(function (root) {
  const PAGE_SIZE = 1000;
  const MAX_ROWS = 100000;
  const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
  const RPC_TARGET_RANGE_DAYS = 30;
  const RPC_RANGE_CONCURRENCY = 2;
  const AUDIT_ID_BATCH_SIZE = 100;
  const READ_BATCH_CONCURRENCY = 4;
  const SIGNED_URL_EXPIRES_SECONDS = 60 * 60;
  const SNAPSHOT_CACHE_MS = 50 * 60 * 1000;
  const SIGNED_URL_BATCH_SIZE = 100;
  const TABLES = Object.freeze({
    audits: 'audits',
    scores: 'audit_scores',
    notes: 'audit_topic_notes',
    actions: 'action_plans',
    attachments: 'audit_attachments',
    criteria: 'public_assessment_structure',
    reportLineScope: 'public_report_line_scope',
    assessmentLineChoices: 'public_assessment_line_choices'
  });

  function unwrapRpcResult(data, operation) {
    const result = Array.isArray(data) ? data[0] : data;
    if (!result || typeof result !== 'object') {
      throw new Error('Supabase returned an invalid response for ' + operation + '.');
    }
    return result;
  }

  function unwrapRpcScalar(data, operation) {
    const result = Array.isArray(data) ? data[0] : data;
    if (typeof result === 'object' && result !== null) {
      const value = result.version ?? result.get_data_version;
      if (value != null) return Number(value);
    }
    if (typeof result === 'number' || typeof result === 'string') return Number(result);
    throw new Error('Supabase returned an invalid response for ' + operation + '.');
  }

  function hasStructuredNoteRows(rows) {
    return Array.isArray(rows) && rows.every(row =>
      row !== null &&
      typeof row === 'object' &&
      !Array.isArray(row) &&
      typeof row.audit_id === 'string' &&
      Number.isInteger(row.topic_no) &&
      typeof row.note === 'string'
    );
  }

  function splitRpcDateRange(from, to) {
    if (from == null || to == null) return [{from, to}];

    const dayMs = 24 * 60 * 60 * 1000;
    const end = Date.parse(to + 'T00:00:00Z');
    let start = Date.parse(from + 'T00:00:00Z');
    const ranges = [];
    while (start <= end) {
      const chunkEnd = Math.min(start + (RPC_TARGET_RANGE_DAYS - 1) * dayMs, end);
      ranges.push({
        from: new Date(start).toISOString().slice(0, 10),
        to: new Date(chunkEnd).toISOString().slice(0, 10)
      });
      start = chunkEnd + dayMs;
    }
    return ranges;
  }

  function mergeRpcSnapshots(snapshots, from, to, summary) {
    const version = snapshots[0].version;
    if (snapshots.some(snapshot => snapshot.version !== version)) {
      throw new Error('Report data changed while it was loading. Refresh the page and try again.');
    }

    const merged = {
      version,
      from,
      to,
      summary,
      audits: [],
      criteria: [],
      scores: [],
      notes: [],
      actions: [],
      attachments: []
    };
    const criteriaByKey = new Map();
    snapshots.forEach(snapshot => {
      ['audits', 'scores', 'notes', 'actions', 'attachments'].forEach(key => {
        if (Array.isArray(snapshot[key])) merged[key].push(...snapshot[key]);
      });
      (Array.isArray(snapshot.criteria) ? snapshot.criteria : []).forEach(row => {
        const key = row.assessment_version_id + '\u0000' + row.item_id;
        if (!criteriaByKey.has(key)) criteriaByKey.set(key, row);
      });
    });
    merged.criteria = [...criteriaByKey.values()];
    return merged;
  }

  function createIndexedDbStore(root) {
    if (!root || !root.indexedDB) return null;
    const databaseName = 'nise-report-cache';
    const storeName = 'snapshots';
    const databasePromise = new Promise((resolve, reject) => {
      const request = root.indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(storeName)) {
          database.createObjectStore(storeName, {keyPath: 'key'});
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Unable to open the report cache.'));
      request.onblocked = () => reject(new Error('The report cache is blocked by another tab.'));
    });

    function transaction(mode, action) {
      return databasePromise.then(database => new Promise((resolve, reject) => {
        const tx = database.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        let result;
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error || new Error('The report cache transaction failed.'));
        tx.onabort = () => reject(tx.error || new Error('The report cache transaction was aborted.'));
        try {
          result = action(store);
        } catch (error) {
          reject(error);
          tx.abort();
        }
      }));
    }

    return Object.freeze({
      get(key) {
        return transaction('readonly', store => {
          const request = store.get(key);
          request.onsuccess = () => {
            const record = request.result;
            return record;
          };
          return request;
        }).then(request => request.result?.value);
      },
      put(key, value) {
        return transaction('readwrite', store => store.put({key, value}));
      },
      clear() {
        return transaction('readwrite', store => store.clear());
      }
    });
  }

  function validateDate(value, label) {
    if (value == null) return;
    if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
      throw new Error(label + ' must be a valid YYYY-MM-DD date');
    }
    const parsed = new Date(value + 'T00:00:00Z');
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
      throw new Error(label + ' must be a valid YYYY-MM-DD date');
    }
  }

  function throwIfError(error, table) {
    if (error) {
      const detail = error.message || String(error);
      throw new Error('Unable to read Supabase table ' + table + ': ' + detail);
    }
  }

  function createDataReader(client, options) {
    if (!client || typeof client.from !== 'function') {
      throw new TypeError('A Supabase client is required.');
    }
    options = options || {};
    const pageSize = options.pageSize || PAGE_SIZE;
    const useRpc = options.useRpc === true;
    const cacheStore = options.cacheStore || createIndexedDbStore(root);
    let criteriaPromise = null;
    let configPromise = null;
    let startupBundlePromise = null;
    let configGeneration = 0;
    let rpcUnavailable = false;
    const signedUrlCache = new Map();
    const signedUrlInFlight = new Map();
    const snapshotCache = new Map();

    async function readAll(table, columns, orderColumn, applyFilters) {
      const rows = [];
      for (let offset = 0; offset < MAX_ROWS; offset += pageSize) {
        let query = client.from(table).select(columns);
        if (applyFilters) query = applyFilters(query);
        query = query
          .order(orderColumn, { ascending: true })
          .range(offset, offset + pageSize - 1);
        const { data, error } = await query;
        throwIfError(error, table);
        if (!Array.isArray(data)) {
          throw new Error('Supabase table ' + table + ' returned an invalid response.');
        }
        rows.push(...data);
        if (data.length < pageSize) return rows;
      }
      throw new Error('Supabase table ' + table + ' exceeded the read limit of ' + MAX_ROWS + ' rows.');
    }

    async function readByAuditIds(table, columns, auditIds, orderColumn, auditIdColumn = 'audit_id') {
      const batches = [];
      for (let offset = 0; offset < auditIds.length; offset += AUDIT_ID_BATCH_SIZE) {
        batches.push(auditIds.slice(offset, offset + AUDIT_ID_BATCH_SIZE));
      }
      const results = new Array(batches.length);
      let nextIndex = 0;
      const workers = Array.from(
        {length: Math.min(READ_BATCH_CONCURRENCY, batches.length)},
        async () => {
          while (nextIndex < batches.length) {
            const index = nextIndex++;
            results[index] = await readAll(
              table,
              columns,
              orderColumn,
              query => query.in(auditIdColumn, batches[index])
            );
          }
        }
      );
      await Promise.all(workers);
      return results.flat();
    }

    function criteriaRows() {
      if (!criteriaPromise) {
        criteriaPromise = startupBundle().then(bundle => bundle.criteria).catch(error => {
          criteriaPromise = null;
          throw error;
        });
      }
      return criteriaPromise;
    }

    function startupBundle() {
      if (!startupBundlePromise) {
        let promise;
        promise = loadStartupBundle().catch(error => {
          if (startupBundlePromise === promise) startupBundlePromise = null;
          throw error;
        });
        startupBundlePromise = promise;
      }
      return startupBundlePromise;
    }

    async function loadRestStartupBundle() {
      const [latestAuditResult, lineRows, auditorRows, reportLineRows, assessmentLineRows, criteriaList] =
        await Promise.all([
          client.from(TABLES.audits)
            .select('assessment_date,workflow_status')
            .neq('workflow_status', 'draft')
            .order('assessment_date', {ascending: false})
            .limit(1),
          readAll('lines', 'id,bu,name,leader,h1,active', 'bu'),
          readAll('auditors', 'id,bu,name,position,employee_id,active', 'bu'),
          readAll(TABLES.reportLineScope, 'line_snapshot,is_kpi', 'line_snapshot'),
          readAll(TABLES.assessmentLineChoices, 'bu,name,leader', 'bu'),
          readAll(
            TABLES.criteria,
            'assessment_version_id,published_at,item_id,section_code,topic_no,sub_no,topic_points,sub_count,sub_points',
            'assessment_version_id'
          )
        ]);
      throwIfError(latestAuditResult.error, TABLES.audits);
      if (!Array.isArray(latestAuditResult.data)) {
        throw new Error('Supabase table ' + TABLES.audits + ' returned an invalid response.');
      }
      return {
        version: null,
        latest_date: latestAuditResult.data[0]?.assessment_date || '',
        lines: lineRows,
        auditors: auditorRows,
        report_line_scope: reportLineRows,
        assessment_line_choices: assessmentLineRows,
        criteria: criteriaList
      };
    }

    async function loadStartupBundle() {
      if (useRpc && !rpcUnavailable && typeof client.rpc === 'function') {
        const versionResult = await client.rpc('get_data_version');
        if (versionResult.error) {
          rpcUnavailable = true;
          console.warn('Phase 2 report RPCs failed; using the REST reader fallback.');
        } else {
          const version = unwrapRpcScalar(versionResult.data, 'get_data_version');
          const cacheKey = 'startup|' + version;
          let publicBundle;
          if (cacheStore) {
            const cached = await cacheStore.get(cacheKey);
            if (cached) publicBundle = cached;
          }
          if (!publicBundle) {
            const publicResult = await client.rpc('get_public_startup_bundle');
            if (publicResult.error) {
              rpcUnavailable = true;
              console.warn('Phase 2 report RPCs failed; using the REST reader fallback.');
            } else {
              publicBundle = unwrapRpcResult(publicResult.data, 'get_public_startup_bundle');
              if (cacheStore) await cacheStore.put(cacheKey, publicBundle);
            }
          }
          if (!publicBundle) return loadRestStartupBundle();

          let authenticated = false;
          if (client.auth && typeof client.auth.getSession === 'function') {
            const sessionResult = await client.auth.getSession();
            if (sessionResult.error) {
              throwIfError(sessionResult.error, 'Supabase auth session');
            }
            authenticated = !!sessionResult.data?.session;
          }
          if (authenticated) {
            const roleResult = await client.rpc('get_role_startup_bundle');
            if (roleResult.error) {
              rpcUnavailable = true;
              console.warn('Phase 2 report RPCs failed; using the REST reader fallback.');
              return loadRestStartupBundle();
            } else {
              const roleBundle = unwrapRpcResult(roleResult.data, 'get_role_startup_bundle');
              return {...publicBundle, ...roleBundle};
            }
          }
          return publicBundle;
        }
      }
      return loadRestStartupBundle();
    }

    async function resolvePhotoUrls(references, options) {
      if (!Array.isArray(references)) throw new TypeError('Photo references must be an array.');
      options = options || {};
      const refresh = options.refresh === true;
      const pathsByBucket = new Map();
      const urlPromises = new Map();
      const now = Date.now();

      references.forEach(reference => {
        if (typeof reference !== 'string') throw new TypeError('A photo reference must be a string.');
        const match = reference.match(/^storage:\/\/([^/]+)\/(.+)$/);
        if (!match) return;
        const bucket = match[1];
        const path = match[2];
        if (bucket !== 'audit-evidence' || path.split('/').some(part => !part || part === '.' || part === '..')) {
          throw new Error('An audit photo reference is invalid.');
        }
        const cacheKey = bucket + '\u0000' + path;
        const cached = signedUrlCache.get(cacheKey);
        if (!refresh && cached && cached.expiresAt > now) {
          urlPromises.set(reference, Promise.resolve(cached.url));
          return;
        }
        if (cached) signedUrlCache.delete(cacheKey);
        const inFlight = signedUrlInFlight.get(cacheKey);
        if (inFlight) {
          urlPromises.set(reference, inFlight.promise);
          return;
        }
        let resolveUrl;
        let rejectUrl;
        const promise = new Promise((resolve, reject) => {
          resolveUrl = resolve;
          rejectUrl = reject;
        });
        signedUrlInFlight.set(cacheKey, {promise, resolve: resolveUrl, reject: rejectUrl});
        urlPromises.set(reference, promise);
        if (!pathsByBucket.has(bucket)) pathsByBucket.set(bucket, []);
        pathsByBucket.get(bucket).push({
          bucket,
          path,
          cacheKey,
          promise,
          resolve: resolveUrl,
          reject: rejectUrl
        });
      });

      const signingTasks = [];
      for (const [bucket, pendingPaths] of pathsByBucket) {
        const paths = pendingPaths;
        for (let offset = 0; offset < paths.length; offset += SIGNED_URL_BATCH_SIZE) {
          const batch = paths.slice(offset, offset + SIGNED_URL_BATCH_SIZE);
          signingTasks.push((async () => {
            try {
              const {data, error} = await client.storage.from(bucket)
                .createSignedUrls(batch.map(item => item.path), SIGNED_URL_EXPIRES_SECONDS);
              throwIfError(error, 'storage bucket ' + bucket);
              if (!Array.isArray(data) || data.length !== batch.length) {
                throw new Error('Supabase storage bucket ' + bucket + ' returned an invalid signed URL response.');
              }
              data.forEach((entry, index) => {
                if (!entry || !entry.signedUrl) {
                  throw new Error('Unable to create a signed URL for an audit attachment in bucket ' + bucket + '.');
                }
                const item = batch[index];
                const key = bucket + '\u0000' + (entry.path || item.path);
                signedUrlCache.set(key, {
                  url: entry.signedUrl,
                  expiresAt: Date.now() + (SIGNED_URL_EXPIRES_SECONDS - 300) * 1000
                });
                item.resolve(entry.signedUrl);
                signedUrlInFlight.delete(item.cacheKey);
              });
            } catch (error) {
              batch.forEach(item => {
                item.reject(error);
                if (signedUrlInFlight.get(item.cacheKey)?.promise === item.promise) {
                  signedUrlInFlight.delete(item.cacheKey);
                }
              });
              throw error;
            }
          })());
        }
      }

      try {
        await Promise.all(signingTasks);
        const resolved = await Promise.all([...urlPromises.values()]);
        return new Map([...urlPromises.keys()].map((reference, index) => [
          reference,
          resolved[index]
        ]));
      } catch (error) {
        await Promise.all([...urlPromises.values()].map(promise => promise.catch(() => undefined)));
        throw error;
      }
    }

    function buildSnapshot({
      auditRows,
      scoreRows,
      noteRows,
      actionRows,
      attachmentRows,
      criteriaList
    }) {
      const reportAudits = auditRows.filter(row => row.workflow_status !== 'draft');
      if (!reportAudits.length) {
        return {audits: [], auditsByDatabaseId: new Map(), criteriaByVersion: new Map()};
      }
      const reportAttachments = attachmentRows.filter(row =>
        row.deletion_status == null || row.deletion_status === 'active'
      );

      const criteriaByVersion = new Map();
      criteriaList.forEach(row => {
        if (!criteriaByVersion.has(row.assessment_version_id)) criteriaByVersion.set(row.assessment_version_id, []);
        criteriaByVersion.get(row.assessment_version_id).push(row);
      });
      criteriaByVersion.forEach(rows => rows.sort((a, b) =>
        a.topic_no - b.topic_no || a.sub_no - b.sub_no
      ));

      const scoresByAudit = new Map();
      scoreRows.forEach(row => {
        if (!scoresByAudit.has(row.audit_id)) scoresByAudit.set(row.audit_id, new Map());
        scoresByAudit.get(row.audit_id).set(row.item_id, row.score);
      });
      const notesByAudit = new Map();
      noteRows.forEach(row => {
        if (!notesByAudit.has(row.audit_id)) notesByAudit.set(row.audit_id, {});
        notesByAudit.get(row.audit_id)[row.topic_no] = row.note;
      });
      const actionsByAudit = new Map();
      const topicByActionId = new Map();
      actionRows.forEach(row => {
        if (!actionsByAudit.has(row.audit_id)) actionsByAudit.set(row.audit_id, {});
        actionsByAudit.get(row.audit_id)[row.topic_no] = {
          owner: row.owner,
          note: row.note,
          due: row.due_date || '',
          by: row.by_snapshot,
          action: row.action_text,
          after: row.after_references || [],
          updated: row.source_updated_at || '',
          status: row.status || ''
        };
        topicByActionId.set(row.id, row.topic_no);
      });
      const photosByAudit = new Map();
      reportAttachments.forEach(row => {
        const topicNo = row.topic_no || topicByActionId.get(row.action_plan_id);
        if (topicNo == null) return;
        const photoReference = row.bucket_name && row.object_path
          ? 'storage://' + row.bucket_name + '/' + row.object_path
          : row.source_reference;
        if (!photoReference) return;
        if (!photosByAudit.has(row.audit_id)) photosByAudit.set(row.audit_id, {});
        const photos = photosByAudit.get(row.audit_id);
        if (!photos[topicNo]) photos[topicNo] = [];
        photos[topicNo].push(photoReference);
      });

      const audits = reportAudits.map(row => {
        const criteria = criteriaByVersion.get(row.assessment_version_id) || [];
        const scoreMap = scoresByAudit.get(row.id) || new Map();
        const scoreValues = Array.isArray(row.scores)
          ? row.scores
          : criteria.map(item => scoreMap.has(item.item_id) ? scoreMap.get(item.item_id) : null);
        return {
          id: row.source_id,
          databaseId: row.id,
          assessment_version_id: row.assessment_version_id,
          date: row.assessment_date,
          ts: row.source_timestamp || '',
          type: row.audit_type,
          line: row.line_snapshot,
          auditorName: row.auditor_snapshot || '',
          auditor: '',
          leader: '',
          mgr: '',
          style: row.style || '',
          ext: row.external_source || '',
          k: row.kpi_values || {},
          assessment_item_ids: criteria.map(item => item.item_id),
          scores: scoreValues,
          notes: notesByAudit.get(row.id) || {},
          acts: actionsByAudit.get(row.id) || {},
          photos: photosByAudit.get(row.id) || {}
        };
      });
      const reportAuditors = new Map();
      audits.filter(audit => audit.type === 'Self').forEach(audit => {
        const key = audit.date + '\u0000' + audit.line;
        if (!reportAuditors.has(key)) reportAuditors.set(key, []);
        reportAuditors.get(key).push(audit);
      });
      reportAuditors.forEach(rows => {
        rows.sort((a, b) => a.ts.localeCompare(b.ts) || a.id.localeCompare(b.id));
        rows.forEach((audit, index) => {
          audit.auditor = 'Auditor ' + (index + 1);
        });
      });
      const auditsByDatabaseId = new Map(audits.map(audit => [audit.databaseId, audit]));
      return {audits, auditsByDatabaseId, criteriaByVersion};
    }

    async function loadRestSnapshot(from, to, options) {
      const summaryOnly = options && options.summary === true;
      const auditRows = await readAll(
        TABLES.audits,
        'id,source_id,assessment_version_id,assessment_date,source_timestamp,audit_type,workflow_status,line_snapshot,auditor_snapshot,style,external_source,kpi_values',
        'id',
        query => {
          if (from != null) query = query.gte('assessment_date', from);
          if (to != null) query = query.lte('assessment_date', to);
          return query;
        }
      );
      const reportAudits = auditRows.filter(row => row.workflow_status !== 'draft');
      if (!reportAudits.length) {
        return {
          mapped: buildSnapshot({
            auditRows,
            scoreRows: [],
            noteRows: [],
            actionRows: [],
            attachmentRows: [],
            criteriaList: []
          }),
          raw: null
        };
      }
      const auditIds = reportAudits.map(row => row.id);
      const [scoreRows, noteRows, actionRows, attachmentRows, criteriaList] = await Promise.all([
        readByAuditIds(TABLES.scores, 'audit_id,assessment_version_id,item_id,score', auditIds, 'audit_id'),
        readByAuditIds(TABLES.notes, 'audit_id,topic_no,note', auditIds, 'audit_id'),
        summaryOnly
          ? Promise.resolve([])
          : readByAuditIds(TABLES.actions, 'id,audit_id,topic_no,owner,note,due_date,by_snapshot,action_text,after_references,source_updated_at,status', auditIds, 'audit_id'),
        summaryOnly
          ? Promise.resolve([])
          : readByAuditIds(TABLES.attachments, 'audit_id,topic_no,action_plan_id,source_reference,bucket_name,object_path,mime_type,deletion_status', auditIds, 'audit_id'),
        criteriaRows()
      ]);
      return {
        mapped: buildSnapshot({
          auditRows,
          scoreRows,
          noteRows,
          actionRows,
          attachmentRows,
          criteriaList
        }),
        raw: null
      };
    }

    function buildSnapshotFromRpcRaw(raw) {
      const auditRows = (Array.isArray(raw.audits) ? raw.audits : []).map(row => ({
        id: row.database_id,
        source_id: row.source_id,
        assessment_version_id: row.assessment_version_id,
        assessment_date: row.assessment_date,
        source_timestamp: row.source_timestamp,
        audit_type: row.audit_type,
        workflow_status: 'submitted',
        line_snapshot: row.line_snapshot,
        auditor_snapshot: row.auditor_snapshot || '',
        style: row.style,
        external_source: row.external_source,
        kpi_values: row.kpi_values,
        scores: row.scores
      }));
      return buildSnapshot({
        auditRows,
        scoreRows: Array.isArray(raw.scores) ? raw.scores : [],
        noteRows: Array.isArray(raw.notes) ? raw.notes : [],
        actionRows: Array.isArray(raw.actions) ? raw.actions : [],
        attachmentRows: Array.isArray(raw.attachments) ? raw.attachments : [],
        criteriaList: Array.isArray(raw.criteria) ? raw.criteria : []
      });
    }

    async function loadRpcSnapshot(from, to, options) {
      const summaryOnly = options && options.summary === true;
      const ranges = splitRpcDateRange(from, to);
      const readRange = async range => {
        const result = await client.rpc('get_report_snapshot', {
          p_from: range.from,
          p_to: range.to,
          p_summary: summaryOnly
        });
        if (result.error) {
          if (result.error.code === '57014' && range.from < range.to) {
            const dayMs = 24 * 60 * 60 * 1000;
            const start = Date.parse(range.from + 'T00:00:00Z');
            const end = Date.parse(range.to + 'T00:00:00Z');
            const dayCount = Math.floor((end - start) / dayMs) + 1;
            const leftEnd = start + Math.floor(dayCount / 2) * dayMs - dayMs;
            const left = {
              from: range.from,
              to: new Date(leftEnd).toISOString().slice(0, 10)
            };
            const right = {
              from: new Date(leftEnd + dayMs).toISOString().slice(0, 10),
              to: range.to
            };
            return [...await readRange(left), ...await readRange(right)];
          }
          const error = new Error(
            'Unable to read Supabase RPC get_report_snapshot: ' +
            (result.error.message || result.error)
          );
          if (result.error.code) error.code = result.error.code;
          throw error;
        }
        return [unwrapRpcResult(result.data, 'get_report_snapshot')];
      };
      const snapshotsByRange = new Array(ranges.length);
      let nextRange = 0;
      const workers = Array.from(
        {length: Math.min(RPC_RANGE_CONCURRENCY, ranges.length)},
        async () => {
          while (nextRange < ranges.length) {
            const index = nextRange++;
            snapshotsByRange[index] = await readRange(ranges[index]);
          }
        }
      );
      await Promise.all(workers);
      const snapshots = snapshotsByRange.flat();
      const raw = snapshots.length === 1
        ? snapshots[0]
        : mergeRpcSnapshots(snapshots, from, to, summaryOnly);
      const reportAudits = Array.isArray(raw.audits) ? raw.audits : [];
      const auditorRows = await readByAuditIds(
        TABLES.audits,
        'id,auditor_snapshot',
        reportAudits.map(row => row.database_id),
        'id',
        'id'
      );
      const auditorNames = new Map(auditorRows.map(row => [row.id, row.auditor_snapshot || '']));
      const namedRaw = {
        ...raw,
        audits: reportAudits.map(row => ({
          ...row,
          auditor_snapshot: auditorNames.get(row.database_id) || ''
        }))
      };
      const normalizedRaw = hasStructuredNoteRows(namedRaw.notes)
        ? namedRaw
        : {
          ...namedRaw,
          notes: await readByAuditIds(
            TABLES.notes,
            'audit_id,topic_no,note',
            reportAudits.map(row => row.database_id),
            'audit_id'
          )
        };
      return {mapped: buildSnapshotFromRpcRaw(normalizedRaw), raw: normalizedRaw};
    }

    async function loadSnapshot(from, to, options) {
      if (useRpc && from != null && to != null && !rpcUnavailable && typeof client.rpc === 'function') {
        try {
          return await loadRpcSnapshot(from, to, options);
        } catch (error) {
          if (!error || !['PGRST202', '42883'].includes(error.code)) throw error;
          rpcUnavailable = true;
          console.warn('Phase 2 report RPCs failed; using the REST reader fallback.');
        }
      }
      return loadRestSnapshot(from, to, options);
    }

    async function loadCurrentSnapshot(from, to, options, rangeKey) {
      const bundle = await startupBundle();
      const version = bundle.version || '';
      const versionKey = 'snapshot-v3|' + rangeKey + '|' + version;
      let raw = null;
      let mapped = null;
      if (cacheStore && version) raw = await cacheStore.get(versionKey);
      if (raw) {
        mapped = buildSnapshotFromRpcRaw(raw);
      } else {
        const loaded = await loadSnapshot(from, to, options);
        raw = loaded.raw;
        mapped = loaded.mapped;
        if (cacheStore && version && raw) await cacheStore.put(versionKey, raw);
      }
      if (cacheStore && raw) {
        await cacheStore.put('snapshot-latest|' + rangeKey, raw);
      }
      return {mapped, raw};
    }

    function emitReportEvent(name, detail) {
      if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
        root.dispatchEvent(new root.CustomEvent(name, {detail}));
      }
    }

    async function snapshot(from, to, options) {
      const summaryOnly = options && options.summary === true;
      const rangeKey = (from || '') + '|' + (to || '') + '|' +
        (summaryOnly ? 'summary' : 'full');
      const cached = snapshotCache.get(rangeKey);
      if (cached && Date.now() - cached.createdAt < SNAPSHOT_CACHE_MS) return cached.promise;

      let promise;
      promise = (async () => {
        const latestKey = 'snapshot-latest|' + rangeKey;
        let staleRaw = cacheStore ? await cacheStore.get(latestKey) : null;
        if (!staleRaw && cacheStore && summaryOnly) {
          const fullRangeKey = (from || '') + '|' + (to || '') + '|full';
          staleRaw = await cacheStore.get('snapshot-latest|' + fullRangeKey);
        }
        const hasAuditorSnapshots = staleRaw && Array.isArray(staleRaw.audits) &&
          staleRaw.audits.every(row => Object.prototype.hasOwnProperty.call(row, 'auditor_snapshot'));
        if (hasAuditorSnapshots) {
          const staleMapped = buildSnapshotFromRpcRaw(staleRaw);
          void loadCurrentSnapshot(from, to, options, rangeKey).then(fresh => {
            snapshotCache.set(rangeKey, {
              createdAt: Date.now(),
              promise: Promise.resolve(fresh.mapped)
            });
            const dataChanged = fresh.raw &&
              (fresh.raw.version !== staleRaw.version ||
                !Array.isArray(staleRaw.audits?.[0]?.scores) &&
                Array.isArray(fresh.raw.audits?.[0]?.scores));
            if (dataChanged) {
              emitReportEvent('nise:report-snapshot-updated', {
                from,
                to,
                summary: summaryOnly
              });
            }
          }).catch(error => {
            snapshotCache.delete(rangeKey);
            console.error('Unable to refresh a cached report snapshot.', error);
            emitReportEvent('nise:report-refresh-failed', {message: error.message || String(error)});
          });
          return staleMapped;
        }
        const loaded = await loadCurrentSnapshot(from, to, options, rangeKey);
        return loaded.mapped;
      })().catch(error => {
        if (snapshotCache.get(rangeKey)?.promise === promise) snapshotCache.delete(rangeKey);
        throw error;
      });
      snapshotCache.set(rangeKey, {createdAt: Date.now(), promise});
      return promise;
    }

    function invalidateSnapshots() {
      snapshotCache.clear();
      if (cacheStore) {
        cacheStore.clear().catch(error => {
          console.error('Unable to clear the report cache.', error);
        });
      }
    }

    async function getAudits(from, to, options) {
      validateDate(from, 'from');
      validateDate(to, 'to');
      if (from != null && to != null && from > to) throw new Error('from must not be after to');
      const { audits } = await snapshot(from, to, options);
      return audits.filter(audit =>
        audit.type === 'Self' &&
        (from == null || audit.date >= from) &&
        (to == null || audit.date <= to)
      );
    }

    async function getKPI(from, to, options) {
      const rows = await getAudits(from, to, options);
      return rows.map(audit => ({
        date: audit.date,
        line: audit.line,
        ts: audit.ts,
        eff: audit.k.effA,
        h1: audit.k.h1,
        ms: audit.k.ms,
        hc: audit.k.hc
      }));
    }

    async function getAssessment() {
      const criteriaVersions = await criteriaRows();
      if (!criteriaVersions.length) throw new Error('No published assessment structure is available in Supabase.');
      const latestVersion = criteriaVersions.reduce((latest, row) =>
        !latest || row.published_at > latest.published_at ? row : latest, null
      ).assessment_version_id;
      return criteriaVersions
        .filter(row => row.assessment_version_id === latestVersion)
        .sort((a, b) => a.topic_no - b.topic_no || a.sub_no - b.sub_no)
        .map(row => ({
          assessment_version_id: row.assessment_version_id,
          item_id: row.item_id,
          section_code: row.section_code,
          topic_no: row.topic_no,
          sub_no: row.sub_no,
          topic_title: '',
          topic_subtitle: '',
          criterion: '',
          topic_points: Number(row.topic_points),
          sub_count: row.sub_count,
          sub_points: Number(row.sub_points)
        }));
    }

    async function getConfig() {
      if (!configPromise) {
        const generation = configGeneration;
        let promise;
        promise = loadConfig().then(config => {
          return generation === configGeneration ? config : getConfig();
        }).catch(error => {
          if (generation !== configGeneration) return getConfig();
          if (configPromise === promise) configPromise = null;
          throw error;
        });
        configPromise = promise;
      }
      return configPromise;
    }

    function invalidateConfig() {
      configGeneration += 1;
      configPromise = null;
      startupBundlePromise = null;
      criteriaPromise = null;
      if (cacheStore) {
        cacheStore.clear().catch(error => {
          console.error('Unable to clear the report cache.', error);
        });
      }
    }

    async function loadConfig() {
      const bundle = await startupBundle();
      const lineRows = Array.isArray(bundle.lines) ? bundle.lines : [];
      const auditorRows = Array.isArray(bundle.auditors) ? bundle.auditors : [];
      const reportLineRows = Array.isArray(bundle.report_line_scope)
        ? bundle.report_line_scope
        : [];
      const assessmentLineRows = Array.isArray(bundle.assessment_line_choices)
        ? bundle.assessment_line_choices
        : [];

      const reportLineActivity = new Map(reportLineRows.map(row => [
        String(row.line_snapshot || '').trim(),
        row.is_kpi === true
      ]));
      lineRows.forEach(row => {
        const name = row.bu + ' ' + row.name;
        if (!reportLineActivity.has(name)) reportLineActivity.set(name, row.active === true);
      });
      const reportLines = new Map();
      reportLineRows.forEach(row => {
        const name = String(row.line_snapshot || '').trim();
        if (!name || reportLines.has(name)) return;
        const match = name.match(/^([A-Z0-9]+)\s+(.+)$/i);
        reportLines.set(name, {
          name,
          bu: match ? match[1].toUpperCase() : '',
          line: match ? match[2] : name,
          active: reportLineActivity.get(name) === true
        });
      });
      const linesByName = new Map(lineRows.map(row => [row.bu + ' ' + row.name, {
        id: row.id,
        name: row.bu + ' ' + row.name,
        bu: row.bu,
        line: row.name,
        leader: row.leader,
        h1: row.h1,
        active: row.active
      }]));
      if (!lineRows.length) {
        assessmentLineRows.forEach(row => {
          const name = row.bu + ' ' + row.name;
          linesByName.set(name, {
            id: name,
            name,
            bu: row.bu,
            line: row.name,
            leader: row.leader,
            h1: '',
            active: true
          });
        });
      }
      reportLines.forEach((reportLine, name) => {
        if (!linesByName.has(name)) {
          linesByName.set(name, {
            id: name,
            name,
            bu: reportLine.bu,
            line: reportLine.line,
            leader: '',
            h1: '',
            active: reportLine.active
          });
        }
      });
      const lines = [...linesByName.values()];
      const auditors = auditorRows.filter(row => row.active).map(row => ({
        id: row.id,
        bu: row.bu,
        bus: [row.bu],
        name: row.name,
        position: row.position,
        employeeId: row.employee_id || ''
      }));
      const latestDate = bundle.latest_date || '';
      return {
        reportLines: [...reportLines.values()],
        lines,
        auditors,
        bus: [...new Set([
          ...[...reportLines.values()].map(line => line.bu),
          ...lines.map(line => line.bu)
        ].filter(Boolean))],
        ext: [],
        latestDate
      };
    }

    async function getFindings(date) {
      validateDate(date, 'date');
      const { audits, auditsByDatabaseId, criteriaByVersion } = await snapshot(date, date);
      const findings = [];
      audits.forEach(audit => {
        if (date != null && audit.date !== date) return;
        const auditRows = auditsByDatabaseId.get(audit.databaseId);
        if (!auditRows) return;
        const criteria = criteriaByVersion.get(auditRows.assessment_version_id) || [];
        const byTopic = new Map();
        criteria.forEach(row => {
          if (!byTopic.has(row.topic_no)) byTopic.set(row.topic_no, []);
          byTopic.get(row.topic_no).push(row);
        });
        const topicIndex = new Map();
        [...byTopic.keys()].sort((a, b) => a - b).forEach(topicNo => {
          const first = byTopic.get(topicNo)[0];
          const categoryTopics = [...byTopic.entries()]
            .filter(([, rows]) => rows[0].section_code === first.section_code)
            .map(([no]) => no)
            .sort((a, b) => a - b);
          topicIndex.set(topicNo, categoryTopics.indexOf(topicNo) + 1);
        });
        criteria.forEach(item => {
          const score = auditRows.scores[auditRows.assessment_item_ids.indexOf(item.item_id)];
          if (score !== 0) return;
          const localTopic = topicIndex.get(item.topic_no);
          const itemCode = item.section_code + '-' + localTopic + '.' + item.sub_no;
          findings.push({
            findingId: audit.id + ':' + itemCode,
            sourceRow: findings.length + 2,
            auditId: audit.id,
            date: audit.date,
            line: audit.line,
            type: audit.type,
            topicNo: item.topic_no,
            itemCode,
            category: item.section_code,
            criteria: '',
            note: auditRows.notes[item.topic_no] || null,
            photos: (auditRows.photos[item.topic_no] || []).slice()
          });
        });
      });
      return findings;
    }

    async function getActions(date) {
      validateDate(date, 'date');
      if (date == null) throw new Error('date is required');
      const rows = await getAudits(date, date);
      const latestByKey = new Map();
      rows.forEach(audit => Object.entries(audit.acts).forEach(([topic, action]) => {
        const key = [date, audit.line, topic].join('|');
        const previous = latestByKey.get(key);
        if (!previous || audit.ts > previous.ts) {
          latestByKey.set(key, {...action, key, ext: audit.ext, ts: audit.ts});
        }
      }));
      return [...latestByKey.values()].map(({ts, ...action}) => action);
    }

    return Object.freeze({
      getConfig,
      getAudits,
      getKPI,
      getAssessment,
      getFindings,
      getActions,
      invalidateConfig,
      invalidateSnapshots,
      resolvePhotoUrls
    });
  }

  const api = Object.freeze({ createDataReader });
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.NiseSupabaseDataReader = api;
})(typeof globalThis === 'undefined' ? this : globalThis);
