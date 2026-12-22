const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '..', 'supabase-client.js'), 'utf8');

function loadService({ config, sdk, browser = {} }) {
  const window = {
    NISE_SUPABASE_CONFIG: config,
    supabase: sdk,
    ...browser
  };
  const context = { window, module: { exports: {} } };
  vm.runInNewContext(source, context);
  return { service: context.module.exports, window };
}

function createSdk({ session, role, adminRole, auditor, signInError, beginData, completeData, uploadError, loginEmail } = {}) {
  const calls = [];
  const authStateListeners = [];
  let currentRole = role;
  const currentRoles = {admin: adminRole};
  const authUser = { id: 'user-1', email: 'admin@shopfloor.com', user_metadata: {} };
  const auth = {
    onAuthStateChange: callback => {
      authStateListeners.push(callback);
      callback('INITIAL_SESSION', session
        ? {user: {...authUser, ...(session.user || {})}}
        : null);
      return { data: { subscription: { unsubscribe() {} } } };
    },
    getSession: async () => ({
      data: {
        session: session
          ? { ...session, user: { ...authUser, ...(session.user || {}) } }
          : null
      },
      error: null
    }),
    signInWithPassword: async credentials => {
      calls.push(['signInWithPassword', credentials]);
      if (signInError) return { data: {}, error: signInError };
      const user = { ...authUser, email: credentials.email };
      authStateListeners.forEach(callback => callback('SIGNED_IN', { user }));
      return {
        data: { user },
        error: null
      };
    },
    updateUser: async updates => {
      calls.push(['updateUser', updates]);
      return {
        data: {
          user: {
            ...authUser,
            user_metadata: updates.data || authUser.user_metadata,
            new_email: updates.email || null
          }
        },
        error: null
      };
    },
    signOut: async () => {
      calls.push(['signOut']);
      authStateListeners.forEach(callback => callback('SIGNED_OUT', null));
      return { error: null };
    }
  };
  const from = table => {
    let filters = {};
    return {
      select(columns, options) {
        calls.push(['select', table, columns, options]);
        return this;
      },
      limit(value) {
        calls.push(['limit', table, value]);
        return this;
      },
      eq(column, value) {
        filters[column] = value;
        return this;
      },
      async maybeSingle() {
        calls.push(['maybeSingle', table, filters]);
        const roleData = filters.role === 'admin' ? currentRoles.admin : currentRole;
        return { data: table === 'app_user_roles' ? roleData || null : auditor || null, error: null };
      },
      then(resolve, reject) {
        return Promise.resolve({ count: 387, error: null }).then(resolve, reject);
      }
    };
  };
  const rpc = async (name, args) => {
    calls.push(['rpc', name, args]);
    if (name === 'get_auditor_login_email') return { data: loginEmail, error: null };
    if (name === 'begin_audit_submission') return { data: beginData, error: null };
    if (name === 'complete_audit_submission') return { data: completeData, error: null };
    throw new Error('Unexpected RPC: ' + name);
  };
  const storage = {
    from(bucket) {
      return {
        async upload(path, file, options) {
          calls.push(['upload', bucket, path, file, options]);
          return { data: null, error: uploadError || null };
        }
      };
    }
  };
  return {
    calls,
    emitAuthState(event, authSession) {
      authStateListeners.forEach(callback => callback(event, authSession));
    },
    setRole(nextRole) { currentRole = nextRole; },
    sdk: { createClient: () => ({ auth, from, rpc, storage }) }
  };
}

const config = {
  url: 'https://example.supabase.co',
  publishableKey: 'sb_publishable_test',
  adminEmail: 'admin@shopfloor.com'
};

test('requires a publishable key and does not create a client when it is missing', async () => {
  const { sdk, calls } = createSdk();
  const { service } = loadService({ config: { url: config.url, publishableKey: '' }, sdk });

  await assert.rejects(service.getCurrentAuditor(), /publishable key/);
  assert.deepEqual(calls, []);
});

test('returns null when no Supabase session exists', async () => {
  const { sdk } = createSdk();
  const { service } = loadService({ config, sdk });

  assert.equal(await service.getCurrentAuditor(), null);
  assert.equal(await service.getCurrentAdmin(), null);
});

test('checks the production connection without an exact table count', async () => {
  const { sdk, calls } = createSdk();
  const { service } = loadService({ config, sdk });

  assert.deepEqual(JSON.parse(JSON.stringify(await service.checkConnection())), { connected: true });
  assert.ok(calls.some(call =>
    call[0] === 'select' &&
    call[1] === 'audits' &&
    call[2] === 'id' &&
    call[3] === undefined
  ));
  assert.ok(calls.some(call => call[0] === 'limit' && call[1] === 'audits' && call[2] === 1));
});

test('signs in and resolves the authenticated Auditor through the role mapping', async () => {
  const { sdk, calls } = createSdk({
    role: { role: 'auditor', auditor_id: 'auditor-1', is_active: true },
    auditor: { id: 'auditor-1', name: 'Auditor One', bu: 'G1', active: true }
  });
  const { service } = loadService({ config, sdk });

  const profile = await service.signInAuditor(' auditor@example.com ', 'password');

  assert.equal(profile.user.id, 'user-1');
  assert.equal(profile.auditor.name, 'Auditor One');
  assert.equal(calls[0][0], 'signInWithPassword');
  assert.equal(calls[0][1].email, 'auditor@example.com');
  assert.equal(calls[0][1].password, 'password');
  assert.ok(calls.some(call => call[0] === 'maybeSingle' && call[1] === 'app_user_roles'));
});

test('resolves an Employee ID to an email and signs in with the same ID', async () => {
  const { sdk, calls } = createSdk({
    loginEmail: 'somporn.channgam@shopfloor.com',
    role: { role: 'auditor', auditor_id: 'auditor-1', is_active: true },
    auditor: { id: 'auditor-1', name: 'Somporn Channgam', bu: 'G4', active: true }
  });
  const { service } = loadService({ config, sdk });

  const profile = await service.signInAuditorByEmployeeId('69100099');

  assert.equal(profile.auditor.name, 'Somporn Channgam');
  assert.deepEqual(calls.find(call => call[0] === 'rpc')[1], 'get_auditor_login_email');
  assert.equal(calls.find(call => call[0] === 'rpc')[2].p_employee_id, '69100099');
  const signIn = calls.find(call => call[0] === 'signInWithPassword')[1];
  assert.equal(signIn.email, 'somporn.channgam@shopfloor.com');
  assert.equal(signIn.password, '69100099');
});

test('invalidates role-scoped config when the signed-in user changes', async () => {
  let invalidations = 0;
  const { sdk } = createSdk({
    role: { role: 'auditor', auditor_id: 'auditor-1', is_active: true },
    auditor: { id: 'auditor-1', name: 'Auditor One', bu: 'G1', active: true }
  });
  const { service } = loadService({
    config,
    sdk,
    browser: {
      NiseSupabaseDataReader: {
        createDataReader: () => ({invalidateConfig: () => { invalidations += 1; }})
      }
    }
  });

  service.createDataReader();
  await service.signInAuditor('auditor@example.com', 'password');
  assert.equal(invalidations, 1);
  await service.signOut();
  assert.equal(invalidations, 2);
});

test('invalidates for sign-in, sign-out, and user updates but not same-user token refresh', async () => {
  let invalidations = 0;
  const { sdk, emitAuthState } = createSdk({
    session: { user: { id: 'user-1' } },
    role: { role: 'auditor', auditor_id: 'auditor-1', is_active: true },
    auditor: { id: 'auditor-1', name: 'Auditor One', bu: 'G1', active: true }
  });
  const { service } = loadService({
    config,
    sdk,
    browser: {
      NiseSupabaseDataReader: {
        createDataReader: () => ({invalidateConfig: () => { invalidations += 1; }})
      }
    }
  });

  service.createDataReader();
  await service.getCurrentAuditor();
  emitAuthState('TOKEN_REFRESHED', {user: {id: 'user-1'}});
  assert.equal(invalidations, 0);

  emitAuthState('SIGNED_IN', {user: {id: 'user-1'}});
  assert.equal(invalidations, 1);
  emitAuthState('USER_UPDATED', {user: {id: 'user-1'}});
  assert.equal(invalidations, 2);
  emitAuthState('SIGNED_OUT', null);
  assert.equal(invalidations, 3);
});

test('invalidates role-scoped config when a role mapping changes', async () => {
  let invalidations = 0;
  const { sdk, setRole } = createSdk({
    session: { user: { id: 'user-1' } },
    role: { role: 'auditor', auditor_id: 'auditor-1', is_active: true },
    auditor: { id: 'auditor-1', name: 'Auditor One', bu: 'G1', active: true }
  });
  const { service } = loadService({
    config,
    sdk,
    browser: {
      NiseSupabaseDataReader: {
        createDataReader: () => ({invalidateConfig: () => { invalidations += 1; }})
      }
    }
  });

  service.createDataReader();
  await service.getCurrentAuditor();
  setRole({role: 'auditor', auditor_id: 'auditor-1', is_active: false});
  await service.getCurrentAuditor();

  assert.equal(invalidations, 1);
});

test('signs out an account without an active Auditor role', async () => {
  const { sdk, calls } = createSdk();
  const { service } = loadService({ config, sdk });

  await assert.rejects(service.signInAuditor('admin@example.com', 'password'), /active Auditor role/);
  assert.ok(calls.some(call => call[0] === 'signOut'));
});

test('signs in an Admin only when Supabase maps the account to an active Admin role', async () => {
  const { sdk, calls } = createSdk({
    adminRole: { role: 'admin', auditor_id: null, is_active: true }
  });
  const { service } = loadService({ config, sdk });

  const profile = await service.signInAdmin('password');

  assert.equal(profile.user.id, 'user-1');
  assert.equal(profile.role.role, 'admin');
  assert.equal(calls[0][0], 'signInWithPassword');
  assert.equal(calls[0][1].email, 'admin@shopfloor.com');
  assert.equal(calls[0][1].password, 'password');
  assert.ok(calls.some(call => call[0] === 'maybeSingle' &&
    call[1] === 'app_user_roles' && call[2].role === 'admin'));
});

test('rejects and signs out an account without an active Admin role', async () => {
  const { sdk, calls } = createSdk();
  const { service } = loadService({ config, sdk });

  await assert.rejects(service.signInAdmin('password'), /active Admin role/);
  assert.ok(calls.some(call => call[0] === 'signOut'));
});

test('updates the Admin profile through Supabase Auth and reports pending email confirmation', async () => {
  const { sdk, calls } = createSdk({
    session: { user: { id: 'user-1' } },
    adminRole: { role: 'admin', auditor_id: null, is_active: true }
  });
  const { service } = loadService({ config, sdk });

  const result = await service.updateAdminProfile('Updated Admin', 'updated@example.com');

  assert.equal(result.user.id, 'user-1');
  assert.equal(result.emailConfirmationPending, 'updated@example.com');
  const updateCall = calls.find(call => call[0] === 'updateUser');
  assert.deepEqual(JSON.parse(JSON.stringify(updateCall[1])), {
    data: { full_name: 'Updated Admin' },
    email: 'updated@example.com'
  });
});

test('verifies the current Admin password before changing it', async () => {
  const { sdk, calls } = createSdk({
    session: { user: { id: 'user-1' } },
    adminRole: { role: 'admin', auditor_id: null, is_active: true }
  });
  const { service } = loadService({ config, sdk });

  await service.updateAdminPassword('current-password', 'new-password');

  const signInCall = calls.find(call => call[0] === 'signInWithPassword');
  const updateCall = calls.find(call => call[0] === 'updateUser');
  assert.equal(signInCall[1].email, 'admin@shopfloor.com');
  assert.equal(signInCall[1].password, 'current-password');
  assert.deepEqual(JSON.parse(JSON.stringify(updateCall[1])), { password: 'new-password' });
});

test('does not sign out a different valid role while checking current Admin access', async () => {
  const { sdk, calls } = createSdk({
    session: { user: { id: 'user-1' } },
    role: { role: 'auditor', auditor_id: 'auditor-1', is_active: true }
  });
  const { service } = loadService({ config, sdk });

  assert.equal(await service.getCurrentAdmin(), null);
  assert.equal(calls.some(call => call[0] === 'signOut'), false);
});

test('requires an authenticated Auditor before beginning an audit write', async () => {
  const { sdk, calls } = createSdk();
  const { service } = loadService({ config, sdk });

  await assert.rejects(service.saveAudit({
    sourceId: '00000000-0000-4000-8000-000000000001',
    assessmentVersionId: 'v1',
    assessmentDate: '2026-12-18',
    lineId: 'line-1',
    scores: [],
    notes: {},
    attachments: []
  }), /active Auditor account/);
  assert.equal(calls.some(call => call[0] === 'rpc'), false);
});

test('converts and uploads evidence as WebP before finalizing the audit', async () => {
  const auditId = '00000000-0000-4000-8000-000000000002';
  const sourceId = '00000000-0000-4000-8000-000000000003';
  const sourceKey = `nise-web:${sourceId}:1:1`;
  const { sdk, calls } = createSdk({
    session: { user: { id: 'user-1' } },
    role: { role: 'auditor', auditor_id: 'auditor-1', is_active: true },
    auditor: { id: 'auditor-1', name: 'Auditor One', bu: 'G1', active: true },
    beginData: {
      audit_id: auditId,
      submitted: false,
      attachments: [{ source_key: sourceKey, object_path: `${auditId}/photo.webp` }]
    },
    completeData: { audit_id: auditId, source_timestamp: '2026-12-18T10:00:00Z' }
  });
  class Image {
    set src(value) {
      this.naturalWidth = 1600;
      this.naturalHeight = 900;
      this.onload();
    }
  }
  const browser = {
    fetch: async () => ({ ok: true, blob: async () => ({ type: 'image/jpeg', size: 12 }) }),
    Image,
    URL: { createObjectURL: () => 'blob:source', revokeObjectURL() {} },
    document: {
      createElement() {
        return {
          getContext: () => ({ drawImage() {} }),
          toBlob(callback, type) { callback({ type, size: 4 }); }
        };
      }
    }
  };
  const { service } = loadService({ config, sdk, browser });

  const result = await service.saveAudit({
    sourceId,
    assessmentVersionId: 'v1',
    assessmentDate: '2026-12-18',
    lineId: 'line-1',
    kpiValues: {},
    scores: [{ item_id: '1.1', score: 1 }],
    notes: {},
    attachments: [{ topicNo: 1, position: 1, dataUrl: 'data:image/jpeg;base64,AA==' }]
  });

  assert.equal(result.id, auditId);
  assert.equal(result.ts, '2026-12-18T10:00:00Z');
  const uploadIndex = calls.findIndex(call => call[0] === 'upload');
  const completeIndex = calls.findIndex(call => call[0] === 'rpc' && call[1] === 'complete_audit_submission');
  assert.ok(uploadIndex > -1 && completeIndex > uploadIndex);
  assert.equal(calls[uploadIndex][1], 'audit-evidence');
  assert.equal(calls[uploadIndex][2], `${auditId}/photo.webp`);
  assert.equal(calls[uploadIndex][4].contentType, 'image/webp');
  assert.equal(calls[uploadIndex][4].cacheControl, '300');
  const begin = calls.find(call => call[0] === 'rpc' && call[1] === 'begin_audit_submission');
  assert.equal(begin[2].p_attachments[0].mime_type, 'image/webp');
  assert.equal(begin[2].p_attachments[0].width, 1280);
  assert.equal(begin[2].p_attachments[0].height, 720);
});

test('does not finalize an audit when an evidence upload fails', async () => {
  const sourceId = '00000000-0000-4000-8000-000000000004';
  const { sdk, calls } = createSdk({
    session: { user: { id: 'user-1' } },
    role: { role: 'auditor', auditor_id: 'auditor-1', is_active: true },
    auditor: { id: 'auditor-1', name: 'Auditor One', bu: 'G1', active: true },
    beginData: {
      audit_id: '00000000-0000-4000-8000-000000000005',
      submitted: false,
      attachments: [{
        source_key: `nise-web:${sourceId}:1:1`,
        object_path: '00000000-0000-4000-8000-000000000005/photo.webp'
      }]
    },
    uploadError: { message: 'storage unavailable' }
  });
  class Image {
    set src(value) {
      this.naturalWidth = 10;
      this.naturalHeight = 10;
      this.onload();
    }
  }
  const { service } = loadService({
    config,
    sdk,
    browser: {
      fetch: async () => ({ ok: true, blob: async () => ({ type: 'image/jpeg', size: 12 }) }),
      Image,
      URL: { createObjectURL: () => 'blob:source', revokeObjectURL() {} },
      document: {
        createElement() {
          return {
            getContext: () => ({ drawImage() {} }),
            toBlob(callback, type) { callback({ type, size: 4 }); }
          };
        }
      }
    }
  });

  await assert.rejects(service.saveAudit({
    sourceId,
    assessmentVersionId: 'v1',
    assessmentDate: '2026-12-18',
    lineId: 'line-1',
    kpiValues: {},
    scores: [{ item_id: '1.1', score: 1 }],
    notes: {},
    attachments: [{ topicNo: 1, position: 1, dataUrl: 'data:image/jpeg;base64,AA==' }]
  }), /remains a Draft.*storage unavailable/);
  assert.equal(calls.some(call => call[0] === 'rpc' && call[1] === 'complete_audit_submission'), false);
});

test('returns a completed submission on retry without re-uploading evidence', async () => {
  const auditId = '00000000-0000-4000-8000-000000000006';
  const { sdk, calls } = createSdk({
    session: { user: { id: 'user-1' } },
    role: { role: 'auditor', auditor_id: 'auditor-1', is_active: true },
    auditor: { id: 'auditor-1', name: 'Auditor One', bu: 'G1', active: true },
    beginData: { audit_id: auditId, submitted: true, source_timestamp: '2026-12-18T10:00:00Z', attachments: [] }
  });
  const { service } = loadService({ config, sdk });

  const result = await service.saveAudit({
    sourceId: '00000000-0000-4000-8000-000000000007',
    assessmentVersionId: 'v1',
    assessmentDate: '2026-12-18',
    lineId: 'line-1',
    kpiValues: {},
    scores: [{ item_id: '1.1', score: 1 }],
    notes: {},
    attachments: []
  });

  assert.equal(result.id, auditId);
  assert.equal(result.ts, '2026-12-18T10:00:00Z');
  assert.equal(calls.some(call => call[0] === 'upload'), false);
  assert.equal(calls.some(call => call[0] === 'rpc' && call[1] === 'complete_audit_submission'), false);
});
