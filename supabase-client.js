(function (root) {
  let client = null;
  let dataReader = null;
  let observedUserId;
  const observedRoleStates = new Map();

  function invalidateAuthScopedConfig() {
    if (dataReader && typeof dataReader.invalidateConfig === 'function') {
      dataReader.invalidateConfig();
    }
  }

  function observeAuthState(event, session) {
    if (event !== 'INITIAL_SESSION' && event !== 'SIGNED_IN' && event !== 'SIGNED_OUT' &&
        event !== 'USER_UPDATED') return;
    const userId = session && session.user ? session.user.id : null;
    const identityChanged = observedUserId === undefined
      ? userId !== null
      : observedUserId !== userId;
    observedUserId = userId;
    if (identityChanged) observedRoleStates.clear();
    if (identityChanged || event !== 'INITIAL_SESSION') invalidateAuthScopedConfig();
  }

  function recordRoleState(userId, role, state) {
    const key = userId + ':' + role;
    const previous = observedRoleStates.get(key);
    observedRoleStates.set(key, state);
    if (previous !== undefined && previous !== state) invalidateAuthScopedConfig();
  }

  function getClient() {
    const config = root.NISE_SUPABASE_CONFIG;
    if (!config || !config.url || !config.publishableKey) {
      throw new Error('Set the Supabase publishable key in supabase-config.js before signing in.');
    }
    if (!root.supabase || typeof root.supabase.createClient !== 'function') {
      throw new Error('The Supabase JavaScript client did not load.');
    }
    if (!client) {
      client = root.supabase.createClient(config.url, config.publishableKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
      if (client.auth && typeof client.auth.onAuthStateChange === 'function') {
        client.auth.onAuthStateChange(observeAuthState);
      }
    }
    return client;
  }

  const ADMIN_LOGIN_EMAIL_KEY = 'nise-admin-login-email';

  function getAdminLoginEmail() {
    try {
      const savedEmail = root.localStorage && root.localStorage.getItem(ADMIN_LOGIN_EMAIL_KEY);
      if (savedEmail) return String(savedEmail).trim();
    } catch (error) {
      // Fall back to the public initial email when browser storage is unavailable.
    }
    return String((root.NISE_SUPABASE_CONFIG || {}).adminEmail || '').trim();
  }

  function rememberAdminLoginEmail(email) {
    try {
      if (root.localStorage) root.localStorage.setItem(ADMIN_LOGIN_EMAIL_KEY, String(email || '').trim());
    } catch (error) {
      // The email is not a credential; authentication still uses Supabase Auth.
    }
  }

  async function resolveAuditor(supabase, user, rejectUnauthorized = true) {
    const { data: role, error: roleError } = await supabase
      .from('app_user_roles')
      .select('role, auditor_id, is_active')
      .eq('user_id', user.id)
      .eq('role', 'auditor')
      .maybeSingle();
    if (roleError) throw roleError;
    if (!role || !role.is_active || role.role !== 'auditor' || !role.auditor_id) {
      recordRoleState(user.id, 'auditor', 'inactive-or-unassigned');
      if (rejectUnauthorized) {
        await signOutRejectedAccount(supabase, 'This account does not have an active Auditor role.');
      }
      return null;
    }

    const { data: auditor, error: auditorError } = await supabase
      .from('auditors')
      .select('id, name, bu, active')
      .eq('id', role.auditor_id)
      .maybeSingle();
    if (auditorError) throw auditorError;
    if (!auditor || !auditor.active) {
      recordRoleState(user.id, 'auditor', 'inactive-or-unassigned');
      if (rejectUnauthorized) {
        await signOutRejectedAccount(supabase, 'The Auditor roster entry is missing or inactive.');
      }
      return null;
    }

    recordRoleState(user.id, 'auditor', 'active:' + role.auditor_id);
    return { user, role, auditor };
  }

  async function resolveAdmin(supabase, user, rejectUnauthorized = true) {
    const { data: role, error } = await supabase
      .from('app_user_roles')
      .select('role, auditor_id, is_active')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();
    if (error) throw error;
    if (!role || !role.is_active || role.role !== 'admin' || role.auditor_id != null) {
      recordRoleState(user.id, 'admin', 'inactive-or-unassigned');
      if (rejectUnauthorized) {
        await signOutRejectedAccount(supabase, 'This account does not have an active Admin role.');
      }
      return null;
    }
    recordRoleState(user.id, 'admin', 'active');
    return { user, role };
  }

  async function signOutRejectedAccount(supabase, reason) {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(`${reason} Sign-out also failed: ${error.message || error}`);
    throw new Error(reason);
  }

  async function getCurrentAuditor() {
    const supabase = getClient();
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) return null;
    return resolveAuditor(supabase, data.session.user, false);
  }

  async function getCurrentAdmin() {
    const supabase = getClient();
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) return null;
    const profile = await resolveAdmin(supabase, data.session.user, false);
    if (profile) rememberAdminLoginEmail(profile.user.email);
    return profile;
  }

  async function checkConnection() {
    const { error } = await getClient()
      .from('audits')
      .select('id')
      .limit(1);
    if (error) throw error;
    return { connected: true };
  }

  function createDataReader() {
    if (!root.NiseSupabaseDataReader || typeof root.NiseSupabaseDataReader.createDataReader !== 'function') {
      throw new Error('The Supabase data reader did not load.');
    }
    if (!dataReader) {
      dataReader = root.NiseSupabaseDataReader.createDataReader(getClient(), {
        useRpc: root.NISE_SUPABASE_CONFIG?.useRpc === true
      });
    }
    return dataReader;
  }

  function invalidateDataSnapshots() {
    if (dataReader) dataReader.invalidateSnapshots();
  }

  async function resolvePhotoUrls(references, options) {
    return createDataReader().resolvePhotoUrls(references, options);
  }

  async function signInAuditor(email, password) {
    const supabase = getClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(email || '').trim(),
      password: String(password || '')
    });
    if (error) throw error;
    const user = data.user || data.session?.user;
    if (!user) throw new Error('Supabase sign-in returned no user.');
    return resolveAuditor(supabase, user);
  }

  async function signInAuditorByEmployeeId(employeeId) {
    const normalizedEmployeeId = String(employeeId || '').trim();
    if (!normalizedEmployeeId) throw new Error('An Employee ID is required.');

    const supabase = getClient();
    const { data, error } = await supabase.rpc('get_auditor_login_email', {
      p_employee_id: normalizedEmployeeId
    });
    if (error) throw error;
    const email = typeof data === 'string'
      ? data
      : data && typeof data.email === 'string'
        ? data.email
        : '';
    if (!email) throw new Error('Supabase did not return an Auditor login email.');

    return signInAuditor(email, normalizedEmployeeId);
  }

  async function signInAdmin(password) {
    const supabase = getClient();
    const email = getAdminLoginEmail();
    if (!email) throw new Error('The Admin sign-in email is not configured.');
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: String(password || '')
    });
    if (error) throw error;
    const user = data.user || data.session?.user;
    if (!user) throw new Error('Supabase sign-in returned no user.');
    const profile = await resolveAdmin(supabase, user);
    rememberAdminLoginEmail(profile.user.email);
    return profile;
  }

  async function updateAdminProfile(displayName, email) {
    const supabase = getClient();
    const current = await getCurrentAdmin();
    if (!current) throw new Error('An active Admin session is required to update this account.');

    const normalizedEmail = String(email || '').trim();
    if (!normalizedEmail) throw new Error('A valid Admin email is required.');
    const updates = {
      data: {
        ...(current.user.user_metadata || {}),
        full_name: String(displayName || '').trim()
      }
    };
    if (normalizedEmail.toLowerCase() !== String(current.user.email || '').toLowerCase()) {
      updates.email = normalizedEmail;
    }

    const { data, error } = await supabase.auth.updateUser(updates);
    if (error) throw error;
    if (!data.user || data.user.id !== current.user.id) {
      throw new Error('Supabase returned a different user while updating the Admin account.');
    }
    rememberAdminLoginEmail(data.user.email);
    return {
      user: data.user,
      emailConfirmationPending: String(data.user.new_email || '').trim() || null
    };
  }

  async function updateAdminPassword(currentPassword, newPassword) {
    const supabase = getClient();
    const current = await getCurrentAdmin();
    if (!current) throw new Error('An active Admin session is required to update this account.');

    const { data: verified, error: verifyError } = await supabase.auth.signInWithPassword({
      email: String(current.user.email || ''),
      password: String(currentPassword || '')
    });
    if (verifyError) throw verifyError;
    const verifiedUser = verified.user || verified.session?.user;
    if (!verifiedUser || verifiedUser.id !== current.user.id) {
      throw new Error('The current password did not authenticate the signed-in Admin account.');
    }

    const { data, error } = await supabase.auth.updateUser({
      password: String(newPassword || '')
    });
    if (error) throw error;
    if (!data.user || data.user.id !== current.user.id) {
      throw new Error('Supabase returned a different user while updating the Admin password.');
    }
    return data.user;
  }

  async function signOut() {
    const { error } = await getClient().auth.signOut();
    if (error) throw error;
  }

  async function webpImage(dataUrl) {
    if (typeof dataUrl !== 'string' || !/^data:image\/[a-z0-9.+-]+;base64,/i.test(dataUrl)) {
      throw new Error('An audit photo is not a valid local image.');
    }
    if (typeof root.fetch !== 'function' || !root.Image || !root.document || !root.URL) {
      throw new Error('This browser cannot prepare audit photos for upload.');
    }

    const response = await root.fetch(dataUrl);
    if (!response.ok) throw new Error('Unable to read an audit photo from the local draft.');
    const source = await response.blob();
    const image = await new Promise((resolve, reject) => {
      const objectUrl = root.URL.createObjectURL(source);
      const element = new root.Image();
      element.onload = () => {
        root.URL.revokeObjectURL(objectUrl);
        resolve(element);
      };
      element.onerror = () => {
        root.URL.revokeObjectURL(objectUrl);
        reject(new Error('Unable to decode an audit photo.'));
      };
      element.src = objectUrl;
    });

    const imageWidth = image.naturalWidth || image.width;
    const imageHeight = image.naturalHeight || image.height;
    if (!imageWidth || !imageHeight) throw new Error('An audit photo has invalid dimensions.');
    const scale = Math.min(1, 1280 / Math.max(imageWidth, imageHeight));
    const width = Math.max(1, Math.round(imageWidth * scale));
    const height = Math.max(1, Math.round(imageHeight * scale));
    const canvas = root.document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('This browser cannot convert audit photos to WebP.');
    context.drawImage(image, 0, 0, width, height);

    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.82));
    if (!blob || blob.type !== 'image/webp') {
      throw new Error('This browser could not encode audit photos as WebP.');
    }
    if (blob.size < 1 || blob.size > 5 * 1024 * 1024) {
      throw new Error('Each audit photo must be smaller than 5 MiB after WebP conversion.');
    }
    return { blob, width, height };
  }

  function unwrapRpcResult(data, operation) {
    const result = Array.isArray(data) ? data[0] : data;
    if (!result || typeof result !== 'object') {
      throw new Error('Supabase returned an invalid response for ' + operation + '.');
    }
    return result;
  }

  async function saveAudit(input) {
    if (!input || !input.sourceId || !input.lineId || !input.assessmentVersionId ||
        !input.assessmentDate || !Array.isArray(input.scores) || !input.notes ||
        !Array.isArray(input.attachments)) {
      throw new TypeError('Audit submission data is incomplete.');
    }

    const profile = await getCurrentAuditor();
    if (!profile) throw new Error('Sign in with an active Auditor account before saving.');

    const images = new Map();
    const preparedAttachments = [];
    for (const attachment of input.attachments) {
      const topicNo = Number(attachment.topicNo);
      const position = Number(attachment.position);
      if (!Number.isInteger(topicNo) || topicNo < 1 || !Number.isInteger(position) || position < 1) {
        throw new TypeError('An audit photo has an invalid topic or position.');
      }
      const sourceKey = `nise-web:${input.sourceId}:${topicNo}:${position}`;
      if (images.has(sourceKey)) throw new TypeError('An audit photo position is duplicated.');
      const encoded = await webpImage(attachment.dataUrl);
      images.set(sourceKey, encoded);
      preparedAttachments.push({
        topic_no: topicNo,
        position,
        mime_type: 'image/webp',
        file_size_bytes: encoded.blob.size,
        width: encoded.width,
        height: encoded.height
      });
    }

    const supabase = getClient();
    const { data: beginData, error: beginError } = await supabase.rpc('begin_audit_submission', {
      p_source_id: input.sourceId,
      p_assessment_version_id: input.assessmentVersionId,
      p_assessment_date: input.assessmentDate,
      p_line_id: input.lineId,
      p_style: input.style || '',
      p_manager_snapshot: input.managerSnapshot || '',
      p_kpi_values: input.kpiValues,
      p_scores: input.scores,
      p_notes: input.notes,
      p_attachments: preparedAttachments
    });
    if (beginError) throw new Error('Unable to save the audit Draft: ' + (beginError.message || beginError));
    const draft = unwrapRpcResult(beginData, 'begin_audit_submission');
    if (!draft.audit_id) throw new Error('Supabase did not return an audit identifier.');
    if (draft.submitted === true) {
      invalidateDataSnapshots();
      return { id: draft.audit_id, ts: draft.source_timestamp || '' };
    }
    if (!Array.isArray(draft.attachments)) {
      throw new Error('Supabase returned an invalid audit attachment list.');
    }

    for (const attachment of draft.attachments) {
      const image = images.get(attachment.source_key);
      if (!image || typeof attachment.object_path !== 'string') {
        throw new Error('Supabase returned an unmatched audit photo.');
      }
      const originalUpload = await supabase.storage
        .from('audit-evidence')
        .upload(attachment.object_path, image.blob, {
          contentType: 'image/webp',
          cacheControl: '300',
          upsert: true
        });
      if (originalUpload.error) {
        throw new Error(
          'The audit remains a Draft because an evidence photo could not be uploaded: ' +
          (originalUpload.error.message || originalUpload.error)
        );
      }
    }

    const { data: completeData, error: completeError } = await supabase.rpc('complete_audit_submission', {
      p_source_id: input.sourceId
    });
    if (completeError) {
      throw new Error(
        'The audit remains a Draft because final submission failed: ' +
        (completeError.message || completeError)
      );
    }
    const completed = unwrapRpcResult(completeData, 'complete_audit_submission');
    if (completed.audit_id !== draft.audit_id) {
      throw new Error('Supabase returned a different audit identifier after submission.');
    }
    invalidateDataSnapshots();
    return { id: completed.audit_id, ts: completed.source_timestamp || completed.submitted_at || '' };
  }

  const service = {
    checkConnection,
    createDataReader,
    getCurrentAdmin,
    getCurrentAuditor,
    resolvePhotoUrls,
    saveAudit,
    signInAdmin,
    signInAuditor,
    signInAuditorByEmployeeId,
    signOut,
    updateAdminPassword,
    updateAdminProfile
  };
  root.NiseSupabase = service;
  if (typeof module !== 'undefined' && module.exports) module.exports = service;
})(typeof window !== 'undefined' ? window : globalThis);
