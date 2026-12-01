import { useEffect, useState } from 'react';

export async function managementRequest(user, path, options = {}) {
  if (!user?.accessToken) throw new Error('Vui lòng đăng nhập lại để tiếp tục.');
  let response;
  try {
    response = await fetch('/api' + path, {
      ...options,
      headers: {
        Authorization: 'Bearer ' + user.accessToken,
        ...(options.body && { 'Content-Type': 'application/json' }),
        ...options.headers
      }
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Chưa kết nối được với máy chủ. Vui lòng thử lại.');
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.success) {
    if (response.status === 401) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    if (response.status === 403) throw new Error('Tài khoản của bạn chưa có quyền thực hiện thao tác này.');
    if (response.status === 404) throw new Error('Chưa tìm thấy dữ liệu trên máy chủ.');
    throw new Error(response.status >= 500 ? 'Máy chủ tạm thời chưa phản hồi. Vui lòng thử lại.' : body?.message || 'Không thể hoàn tất thao tác.');
  }
  return body.data;
}

export function useManagementQuery(user, path) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const token = user?.accessToken;
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    managementRequest({ accessToken: token }, path, { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) setResult({ token, path, revision, data }); })
      .catch(error => { if (!controller.signal.aborted) setResult({ token, path, revision, error: error.message }); });
    return () => controller.abort();
  }, [token, path, revision]);
  const current = result?.token === token && result?.path === path && result?.revision === revision ? result : null;
  return { loading: Boolean(path && !current), data: current?.data, error: current?.error, reload: () => setRevision(n => n + 1) };
}
