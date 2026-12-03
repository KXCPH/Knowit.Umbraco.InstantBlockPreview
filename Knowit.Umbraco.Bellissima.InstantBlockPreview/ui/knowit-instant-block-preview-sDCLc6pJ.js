import { html as N, styleMap as z, unsafeHTML as V, css as ae, customElement as ie } from "@umbraco-cms/backoffice/external/lit";
import { UMB_PROPERTY_CONTEXT as oe } from "@umbraco-cms/backoffice/property";
import { UMB_DOCUMENT_WORKSPACE_CONTEXT as ne } from "@umbraco-cms/backoffice/document";
import { debounce as ce } from "@umbraco-cms/backoffice/utils";
import { O as o } from "./index-Bdbw5jUx.js";
import "@umbraco-cms/backoffice/ufm";
import { UMB_BLOCK_MANAGER_CONTEXT as de, UMB_BLOCK_ENTRY_CONTEXT as ue } from "@umbraco-cms/backoffice/block";
import { UmbLitElement as he } from "@umbraco-cms/backoffice/lit-element";
class X extends Error {
  constructor(e, r, s) {
    super(s), this.name = "ApiError", this.url = r.url, this.status = r.status, this.statusText = r.statusText, this.body = r.body, this.request = e;
  }
}
class pe extends Error {
  constructor(e) {
    super(e), this.name = "CancelError";
  }
  get isCancelled() {
    return !0;
  }
}
class le {
  constructor(e) {
    this._isResolved = !1, this._isRejected = !1, this._isCancelled = !1, this.cancelHandlers = [], this.promise = new Promise((r, s) => {
      this._resolve = r, this._reject = s;
      const a = (u) => {
        this._isResolved || this._isRejected || this._isCancelled || (this._isResolved = !0, this._resolve && this._resolve(u));
      }, i = (u) => {
        this._isResolved || this._isRejected || this._isCancelled || (this._isRejected = !0, this._reject && this._reject(u));
      }, d = (u) => {
        this._isResolved || this._isRejected || this._isCancelled || this.cancelHandlers.push(u);
      };
      return Object.defineProperty(d, "isResolved", {
        get: () => this._isResolved
      }), Object.defineProperty(d, "isRejected", {
        get: () => this._isRejected
      }), Object.defineProperty(d, "isCancelled", {
        get: () => this._isCancelled
      }), e(a, i, d);
    });
  }
  get [Symbol.toStringTag]() {
    return "Cancellable Promise";
  }
  then(e, r) {
    return this.promise.then(e, r);
  }
  catch(e) {
    return this.promise.catch(e);
  }
  finally(e) {
    return this.promise.finally(e);
  }
  cancel() {
    if (!(this._isResolved || this._isRejected || this._isCancelled)) {
      if (this._isCancelled = !0, this.cancelHandlers.length)
        try {
          for (const e of this.cancelHandlers)
            e();
        } catch (e) {
          console.warn("Cancellation threw an error", e);
          return;
        }
      this.cancelHandlers.length = 0, this._reject && this._reject(new pe("Request aborted"));
    }
  }
  get isCancelled() {
    return this._isCancelled;
  }
}
const R = (t) => typeof t == "string", $ = (t) => R(t) && t !== "", L = (t) => t instanceof Blob, Z = (t) => t instanceof FormData, me = (t) => {
  try {
    return btoa(t);
  } catch {
    return Buffer.from(t).toString("base64");
  }
}, ye = (t) => {
  const e = [], r = (a, i) => {
    e.push(`${encodeURIComponent(a)}=${encodeURIComponent(String(i))}`);
  }, s = (a, i) => {
    i != null && (i instanceof Date ? r(a, i.toISOString()) : Array.isArray(i) ? i.forEach((d) => s(a, d)) : typeof i == "object" ? Object.entries(i).forEach(([d, u]) => s(`${a}[${d}]`, u)) : r(a, i));
  };
  return Object.entries(t).forEach(([a, i]) => s(a, i)), e.length ? `?${e.join("&")}` : "";
}, Te = (t, e) => {
  const r = encodeURI, s = e.url.replace("{api-version}", t.VERSION).replace(/{(.*?)}/g, (i, d) => {
    var u;
    return (u = e.path) != null && u.hasOwnProperty(d) ? r(String(e.path[d])) : i;
  }), a = t.BASE + s;
  return e.query ? a + ye(e.query) : a;
}, be = (t) => {
  if (t.formData) {
    const e = new FormData(), r = (s, a) => {
      R(a) || L(a) ? e.append(s, a) : e.append(s, JSON.stringify(a));
    };
    return Object.entries(t.formData).filter(([, s]) => s != null).forEach(([s, a]) => {
      Array.isArray(a) ? a.forEach((i) => r(s, i)) : r(s, a);
    }), e;
  }
}, S = async (t, e) => typeof e == "function" ? e(t) : e, fe = async (t, e) => {
  const [r, s, a, i] = await Promise.all([
    // @ts-ignore
    S(e, t.TOKEN),
    // @ts-ignore
    S(e, t.USERNAME),
    // @ts-ignore
    S(e, t.PASSWORD),
    // @ts-ignore
    S(e, t.HEADERS)
  ]), d = Object.entries({
    Accept: "application/json",
    ...i,
    ...e.headers
  }).filter(([, u]) => u != null).reduce((u, [m, l]) => ({
    ...u,
    [m]: String(l)
  }), {});
  if ($(r) && (d.Authorization = `Bearer ${r}`), $(s) && $(a)) {
    const u = me(`${s}:${a}`);
    d.Authorization = `Basic ${u}`;
  }
  return e.body !== void 0 && (e.mediaType ? d["Content-Type"] = e.mediaType : L(e.body) ? d["Content-Type"] = e.body.type || "application/octet-stream" : R(e.body) ? d["Content-Type"] = "text/plain" : Z(e.body) || (d["Content-Type"] = "application/json")), new Headers(d);
}, ge = (t) => {
  var e, r;
  if (t.body !== void 0)
    return (e = t.mediaType) != null && e.includes("application/json") || (r = t.mediaType) != null && r.includes("+json") ? JSON.stringify(t.body) : R(t.body) || L(t.body) || Z(t.body) ? t.body : JSON.stringify(t.body);
}, ke = async (t, e, r, s, a, i, d) => {
  const u = new AbortController();
  let m = {
    headers: i,
    body: s ?? a,
    method: e.method,
    signal: u.signal
  };
  for (const l of t.interceptors.request._fns)
    m = await l(m);
  return d(() => u.abort()), await fetch(r, m);
}, ve = (t, e) => {
  if (e) {
    const r = t.headers.get(e);
    if (R(r))
      return r;
  }
}, qe = async (t) => {
  if (t.status !== 204)
    try {
      const e = t.headers.get("Content-Type");
      if (e) {
        const r = ["application/octet-stream", "application/pdf", "application/zip", "audio/", "image/", "video/"];
        if (e.includes("application/json") || e.includes("+json"))
          return await t.json();
        if (r.some((s) => e.includes(s)))
          return await t.blob();
        if (e.includes("multipart/form-data"))
          return await t.formData();
        if (e.includes("text/"))
          return await t.text();
      }
    } catch (e) {
      console.error(e);
    }
}, _e = (t, e) => {
  const s = {
    400: "Bad Request",
    401: "Unauthorized",
    402: "Payment Required",
    403: "Forbidden",
    404: "Not Found",
    405: "Method Not Allowed",
    406: "Not Acceptable",
    407: "Proxy Authentication Required",
    408: "Request Timeout",
    409: "Conflict",
    410: "Gone",
    411: "Length Required",
    412: "Precondition Failed",
    413: "Payload Too Large",
    414: "URI Too Long",
    415: "Unsupported Media Type",
    416: "Range Not Satisfiable",
    417: "Expectation Failed",
    418: "Im a teapot",
    421: "Misdirected Request",
    422: "Unprocessable Content",
    423: "Locked",
    424: "Failed Dependency",
    425: "Too Early",
    426: "Upgrade Required",
    428: "Precondition Required",
    429: "Too Many Requests",
    431: "Request Header Fields Too Large",
    451: "Unavailable For Legal Reasons",
    500: "Internal Server Error",
    501: "Not Implemented",
    502: "Bad Gateway",
    503: "Service Unavailable",
    504: "Gateway Timeout",
    505: "HTTP Version Not Supported",
    506: "Variant Also Negotiates",
    507: "Insufficient Storage",
    508: "Loop Detected",
    510: "Not Extended",
    511: "Network Authentication Required",
    ...t.errors
  }[e.status];
  if (s)
    throw new X(t, e, s);
  if (!e.ok) {
    const a = e.status ?? "unknown", i = e.statusText ?? "unknown", d = (() => {
      try {
        return JSON.stringify(e.body, null, 2);
      } catch {
        return;
      }
    })();
    throw new X(
      t,
      e,
      `Generic Error: status: ${a}; status text: ${i}; body: ${d}`
    );
  }
}, n = (t, e) => new le(async (r, s, a) => {
  try {
    const i = Te(t, e), d = be(e), u = ge(e), m = await fe(t, e);
    if (!a.isCancelled) {
      let l = await ke(t, e, i, u, d, m, a);
      for (const se of t.interceptors.response._fns)
        l = await se(l);
      const b = await qe(l), re = ve(l, e.responseHeader);
      let K = b;
      e.responseTransformer && l.ok && (K = await e.responseTransformer(b));
      const J = {
        url: i,
        ok: l.ok,
        status: l.status,
        statusText: l.statusText,
        body: re ?? K
      };
      _e(e, J), r(J.body);
    }
  } catch (i) {
    s(i);
  }
});
class Be {
  /**
   * @param data The data for the request.
   * @param data.requestBody
   * @returns string Created
   * @throws ApiError
   */
  static postDataType(e = {}) {
    return n(o, {
      method: "POST",
      url: "/umbraco/management/api/v1/data-type",
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Generated-Resource",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns unknown OK
   * @throws ApiError
   */
  static getDataTypeById(e) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/data-type/{id}",
      path: {
        id: e.id
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns string OK
   * @throws ApiError
   */
  static deleteDataTypeById(e) {
    return n(o, {
      method: "DELETE",
      url: "/umbraco/management/api/v1/data-type/{id}",
      path: {
        id: e.id
      },
      responseHeader: "Umb-Notifications",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @param data.requestBody
   * @returns string OK
   * @throws ApiError
   */
  static putDataTypeById(e) {
    return n(o, {
      method: "PUT",
      url: "/umbraco/management/api/v1/data-type/{id}",
      path: {
        id: e.id
      },
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Notifications",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @param data.requestBody
   * @returns string Created
   * @throws ApiError
   */
  static postDataTypeByIdCopy(e) {
    return n(o, {
      method: "POST",
      url: "/umbraco/management/api/v1/data-type/{id}/copy",
      path: {
        id: e.id
      },
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Generated-Resource",
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns boolean OK
   * @throws ApiError
   */
  static getDataTypeByIdIsUsed(e) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/data-type/{id}/is-used",
      path: {
        id: e.id
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @param data.requestBody
   * @returns string OK
   * @throws ApiError
   */
  static putDataTypeByIdMove(e) {
    return n(o, {
      method: "PUT",
      url: "/umbraco/management/api/v1/data-type/{id}/move",
      path: {
        id: e.id
      },
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Notifications",
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns unknown OK
   * @throws ApiError
   */
  static getDataTypeByIdReferences(e) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/data-type/{id}/references",
      path: {
        id: e.id
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @returns unknown OK
   * @throws ApiError
   */
  static getDataTypeConfiguration() {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/data-type/configuration",
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.requestBody
   * @returns string Created
   * @throws ApiError
   */
  static postDataTypeFolder(e = {}) {
    return n(o, {
      method: "POST",
      url: "/umbraco/management/api/v1/data-type/folder",
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Generated-Resource",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns unknown OK
   * @throws ApiError
   */
  static getDataTypeFolderById(e) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/data-type/folder/{id}",
      path: {
        id: e.id
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns string OK
   * @throws ApiError
   */
  static deleteDataTypeFolderById(e) {
    return n(o, {
      method: "DELETE",
      url: "/umbraco/management/api/v1/data-type/folder/{id}",
      path: {
        id: e.id
      },
      responseHeader: "Umb-Notifications",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @param data.requestBody
   * @returns string OK
   * @throws ApiError
   */
  static putDataTypeFolderById(e) {
    return n(o, {
      method: "PUT",
      url: "/umbraco/management/api/v1/data-type/folder/{id}",
      path: {
        id: e.id
      },
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Notifications",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.skip
   * @param data.take
   * @param data.name
   * @param data.editorUiAlias
   * @param data.editorAlias
   * @returns unknown OK
   * @throws ApiError
   */
  static getFilterDataType(e = {}) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/filter/data-type",
      query: {
        skip: e.skip,
        take: e.take,
        name: e.name,
        editorUiAlias: e.editorUiAlias,
        editorAlias: e.editorAlias
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns unknown OK
   * @throws ApiError
   */
  static getItemDataType(e = {}) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/item/data-type",
      query: {
        id: e.id
      },
      errors: {
        401: "The resource is protected and requires an authentication token"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.query
   * @param data.skip
   * @param data.take
   * @returns unknown OK
   * @throws ApiError
   */
  static getItemDataTypeSearch(e = {}) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/item/data-type/search",
      query: {
        query: e.query,
        skip: e.skip,
        take: e.take
      },
      errors: {
        401: "The resource is protected and requires an authentication token"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.descendantId
   * @returns unknown OK
   * @throws ApiError
   */
  static getTreeDataTypeAncestors(e = {}) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/tree/data-type/ancestors",
      query: {
        descendantId: e.descendantId
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.parentId
   * @param data.skip
   * @param data.take
   * @param data.foldersOnly
   * @returns unknown OK
   * @throws ApiError
   */
  static getTreeDataTypeChildren(e = {}) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/tree/data-type/children",
      query: {
        parentId: e.parentId,
        skip: e.skip,
        take: e.take,
        foldersOnly: e.foldersOnly
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.skip
   * @param data.take
   * @param data.foldersOnly
   * @returns unknown OK
   * @throws ApiError
   */
  static getTreeDataTypeRoot(e = {}) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/tree/data-type/root",
      query: {
        skip: e.skip,
        take: e.take,
        foldersOnly: e.foldersOnly
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource"
      }
    });
  }
}
class Ee {
  /**
   * @param data The data for the request.
   * @param data.requestBody
   * @returns string Created
   * @throws ApiError
   */
  static postDocumentType(e = {}) {
    return n(o, {
      method: "POST",
      url: "/umbraco/management/api/v1/document-type",
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Generated-Resource",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns unknown OK
   * @throws ApiError
   */
  static getDocumentTypeById(e) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/document-type/{id}",
      path: {
        id: e.id
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns string OK
   * @throws ApiError
   */
  static deleteDocumentTypeById(e) {
    return n(o, {
      method: "DELETE",
      url: "/umbraco/management/api/v1/document-type/{id}",
      path: {
        id: e.id
      },
      responseHeader: "Umb-Notifications",
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @param data.requestBody
   * @returns string OK
   * @throws ApiError
   */
  static putDocumentTypeById(e) {
    return n(o, {
      method: "PUT",
      url: "/umbraco/management/api/v1/document-type/{id}",
      path: {
        id: e.id
      },
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Notifications",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @param data.skip
   * @param data.take
   * @returns unknown OK
   * @throws ApiError
   */
  static getDocumentTypeByIdAllowedChildren(e) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/document-type/{id}/allowed-children",
      path: {
        id: e.id
      },
      query: {
        skip: e.skip,
        take: e.take
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @param data.skip
   * @param data.take
   * @returns unknown OK
   * @throws ApiError
   */
  static getDocumentTypeByIdBlueprint(e) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/document-type/{id}/blueprint",
      path: {
        id: e.id
      },
      query: {
        skip: e.skip,
        take: e.take
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns unknown OK
   * @throws ApiError
   */
  static getDocumentTypeByIdCompositionReferences(e) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/document-type/{id}/composition-references",
      path: {
        id: e.id
      },
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @param data.requestBody
   * @returns string Created
   * @throws ApiError
   */
  static postDocumentTypeByIdCopy(e) {
    return n(o, {
      method: "POST",
      url: "/umbraco/management/api/v1/document-type/{id}/copy",
      path: {
        id: e.id
      },
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Generated-Resource",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns unknown OK
   * @throws ApiError
   */
  static getDocumentTypeByIdExport(e) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/document-type/{id}/export",
      path: {
        id: e.id
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @param data.requestBody
   * @returns string OK
   * @throws ApiError
   */
  static putDocumentTypeByIdImport(e) {
    return n(o, {
      method: "PUT",
      url: "/umbraco/management/api/v1/document-type/{id}/import",
      path: {
        id: e.id
      },
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Notifications",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @param data.requestBody
   * @returns string OK
   * @throws ApiError
   */
  static putDocumentTypeByIdMove(e) {
    return n(o, {
      method: "PUT",
      url: "/umbraco/management/api/v1/document-type/{id}/move",
      path: {
        id: e.id
      },
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Notifications",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.skip
   * @param data.take
   * @returns unknown OK
   * @throws ApiError
   */
  static getDocumentTypeAllowedAtRoot(e = {}) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/document-type/allowed-at-root",
      query: {
        skip: e.skip,
        take: e.take
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.requestBody
   * @returns unknown OK
   * @throws ApiError
   */
  static postDocumentTypeAvailableCompositions(e = {}) {
    return n(o, {
      method: "POST",
      url: "/umbraco/management/api/v1/document-type/available-compositions",
      body: e.requestBody,
      mediaType: "application/json",
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource"
      }
    });
  }
  /**
   * @returns unknown OK
   * @throws ApiError
   */
  static getDocumentTypeConfiguration() {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/document-type/configuration",
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.requestBody
   * @returns string Created
   * @throws ApiError
   */
  static postDocumentTypeFolder(e = {}) {
    return n(o, {
      method: "POST",
      url: "/umbraco/management/api/v1/document-type/folder",
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Generated-Resource",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns unknown OK
   * @throws ApiError
   */
  static getDocumentTypeFolderById(e) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/document-type/folder/{id}",
      path: {
        id: e.id
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns string OK
   * @throws ApiError
   */
  static deleteDocumentTypeFolderById(e) {
    return n(o, {
      method: "DELETE",
      url: "/umbraco/management/api/v1/document-type/folder/{id}",
      path: {
        id: e.id
      },
      responseHeader: "Umb-Notifications",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @param data.requestBody
   * @returns string OK
   * @throws ApiError
   */
  static putDocumentTypeFolderById(e) {
    return n(o, {
      method: "PUT",
      url: "/umbraco/management/api/v1/document-type/folder/{id}",
      path: {
        id: e.id
      },
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Notifications",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.requestBody
   * @returns string Created
   * @throws ApiError
   */
  static postDocumentTypeImport(e = {}) {
    return n(o, {
      method: "POST",
      url: "/umbraco/management/api/v1/document-type/import",
      body: e.requestBody,
      mediaType: "application/json",
      responseHeader: "Umb-Generated-Resource",
      errors: {
        400: "Bad Request",
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource",
        404: "Not Found"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.id
   * @returns unknown OK
   * @throws ApiError
   */
  static getItemDocumentType(e = {}) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/item/document-type",
      query: {
        id: e.id
      },
      errors: {
        401: "The resource is protected and requires an authentication token"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.query
   * @param data.skip
   * @param data.take
   * @returns unknown OK
   * @throws ApiError
   */
  static getItemDocumentTypeSearch(e = {}) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/item/document-type/search",
      query: {
        query: e.query,
        skip: e.skip,
        take: e.take
      },
      errors: {
        401: "The resource is protected and requires an authentication token"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.descendantId
   * @returns unknown OK
   * @throws ApiError
   */
  static getTreeDocumentTypeAncestors(e = {}) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/tree/document-type/ancestors",
      query: {
        descendantId: e.descendantId
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.parentId
   * @param data.skip
   * @param data.take
   * @param data.foldersOnly
   * @returns unknown OK
   * @throws ApiError
   */
  static getTreeDocumentTypeChildren(e = {}) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/tree/document-type/children",
      query: {
        parentId: e.parentId,
        skip: e.skip,
        take: e.take,
        foldersOnly: e.foldersOnly
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource"
      }
    });
  }
  /**
   * @param data The data for the request.
   * @param data.skip
   * @param data.take
   * @param data.foldersOnly
   * @returns unknown OK
   * @throws ApiError
   */
  static getTreeDocumentTypeRoot(e = {}) {
    return n(o, {
      method: "GET",
      url: "/umbraco/management/api/v1/tree/document-type/root",
      query: {
        skip: e.skip,
        take: e.take,
        foldersOnly: e.foldersOnly
      },
      errors: {
        401: "The resource is protected and requires an authentication token",
        403: "The authenticated user do not have access to this resource"
      }
    });
  }
}
function Y(t, e, r, s) {
  const a = JSON.parse(JSON.stringify(t));
  return e.forEach((i) => {
    const d = !i.culture || i.culture === r, u = !i.segment || i.segment === s;
    d && u && (a[i.alias] = i.value);
  }), a;
}
function x(t, e) {
  switch (t) {
    case "Umbraco.Tags":
    case "Umbraco.Decimal":
    case "Umbraco.DropDown.Flexible":
    case "Umbraco.CheckBoxList":
      return JSON.stringify(e);
    case "Umbraco.ContentPicker":
      return e == null || e === "" ? null : typeof e == "string" && e.startsWith("umb://") ? e : `umb://document/${e}`;
    case "Umbraco.MultipleTextstring":
      return Array.isArray(e) ? e.join(`
`) : e ?? "";
    case "Umbraco.MultiNodeTreePicker":
      return Array.isArray(e) ? e.map((r) => typeof r == "string" ? r : `umb://${r.type}/${r.unique}`).join(",") : e ?? "";
    default:
      return we(e);
  }
}
function we(t) {
  if (!t || typeof t != "object" || Array.isArray(t) || !Array.isArray(t.contentData) && !Array.isArray(t.settingsData)) return t;
  const e = JSON.parse(JSON.stringify(t));
  for (const r of [...e.contentData ?? [], ...e.settingsData ?? []])
    for (const s of (r == null ? void 0 : r.values) ?? [])
      s && typeof s.editorAlias == "string" && (s.value = x(s.editorAlias, s.value));
  return e;
}
function Q(t, e) {
  var s;
  const r = JSON.parse(JSON.stringify(t));
  for (const a in r) {
    const i = (s = e[a]) == null ? void 0 : s.editorAlias;
    i && (r[a] = x(i, r[a]));
  }
  return r;
}
var De = Object.defineProperty, Re = Object.getOwnPropertyDescriptor, ee = (t) => {
  throw TypeError(t);
}, Ne = (t, e, r, s) => {
  for (var a = s > 1 ? void 0 : s ? Re(e, r) : e, i = t.length - 1, d; i >= 0; i--)
    (d = t[i]) && (a = (s ? d(e, r, a) : d(a)) || a);
  return s && a && De(e, r, a), a;
}, te = (t, e, r) => e.has(t) || ee("Cannot " + r), c = (t, e, r) => (te(t, e, "read from private field"), r ? r.call(t) : e.get(t)), p = (t, e, r) => e.has(t) ? ee("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, r), h = (t, e, r, s) => (te(t, e, "write to private field"), e.set(t, r), r), A, k, O, q, _, U, I, P, C, B, F, g, j, M, G, v, f, H, W, E, T, w, D;
let y = class extends he {
  constructor() {
    super(), p(this, A), p(this, k), p(this, O), p(this, q), p(this, _), p(this, U), p(this, I), p(this, P), p(this, C), p(this, B), p(this, F), p(this, g), p(this, j), p(this, M), p(this, G, "Loading preview..."), p(this, v, !1), p(this, f), p(this, H), p(this, W), p(this, E), p(this, T), p(this, w), p(this, D), h(this, T, /* @__PURE__ */ new Map()), h(this, f, this.blockBeam()), this.init();
  }
  async init() {
    h(this, k, await fetch("/api/blockpreview")), this.consumeContext(ne, (e) => {
      h(this, I, e == null ? void 0 : e.getUnique()), h(this, P, e == null ? void 0 : e.getContentTypeUnique());
    });
    let t = "";
    this.consumeContext(oe, (e) => {
      var r;
      h(this, A, e == null ? void 0 : e.getAlias()), this.observe(e == null ? void 0 : e.value, (s) => {
        h(this, _, s), this.handleBlock();
      }), t = ((r = e == null ? void 0 : e.getEditor()) == null ? void 0 : r.tagName) ?? "";
    }), this.consumeContext(de, (e) => {
      this.observe(e == null ? void 0 : e.variantId, (r) => {
        h(this, w, r == null ? void 0 : r.culture), h(this, D, r == null ? void 0 : r.segment);
      });
    }), this.consumeContext(ue, async (e) => {
      h(this, U, t == "UMB-PROPERTY-EDITOR-UI-BLOCK-LIST" ? "list" : "grid"), h(this, g, e == null ? void 0 : e.getLabel()), h(this, f, this.blockBeam()), this.requestUpdate(), this.observe(e == null ? void 0 : e.contentKey, (r) => {
        h(this, B, r);
      }), this.observe(e == null ? void 0 : e.contentTypeKey, (r) => {
        h(this, E, r);
      }), this.observe(e == null ? void 0 : e.contentElementTypeKey, (r) => {
        h(this, C, r);
      }), this.observe(e == null ? void 0 : e.settingsElementTypeKey, (r) => {
        h(this, F, r);
      }), this.observe(e == null ? void 0 : e.workspaceEditContentPath, (r) => {
        h(this, j, r);
      }), this.observe(e == null ? void 0 : e.workspaceEditSettingsPath, (r) => {
        h(this, M, r);
      }), this.observe(e == null ? void 0 : e.contentElementTypeIcon, (r) => {
        h(this, H, r);
      }), await this.GetDataTypes(), e == null || e.settingsValues().then(async (r) => {
        this.observe(r, async (s) => {
          h(this, O, s), this.handleBlock();
        });
      }), e == null || e.contentValues().then(async (r) => {
        this.observe(r, async (s) => {
          h(this, q, s), this.handleBlock();
        });
      });
    });
  }
  async handleBlock() {
    var m, l;
    if (h(this, v, !0), c(this, q) == null)
      return;
    const t = c(this, q), e = c(this, O), r = Y(t, ((m = c(this, _).contentData.find((b) => b.key === c(this, B))) == null ? void 0 : m.values) ?? [], c(this, w), c(this, D)), s = e && Y(t, ((l = c(this, _).settingsData.find((b) => b.key === c(this, B))) == null ? void 0 : l.values) ?? [], c(this, w), c(this, D)), a = Q(r, y.typeDefinitions), i = e && Q(s, y.typeDefinitions), d = {
      content: JSON.stringify(a),
      settings: JSON.stringify(i),
      contentId: c(this, I),
      propertyTypeAlias: c(this, A),
      contentTypeId: c(this, P),
      contentElementTypeKey: c(this, C),
      settingsElementTypeKey: c(this, F),
      blockType: c(this, U)
    }, u = await this.fetchBlockPreview(d);
    this.buildHtml(u), this.requestUpdate(), this.parseBlockScriptsAndAttachListeners();
  }
  async fetchBlockPreview(t) {
    c(this, T) === void 0 && h(this, T, /* @__PURE__ */ new Map());
    const e = JSON.stringify(t);
    if (c(this, T).has(e))
      return c(this, T).get(e);
    const s = await (await fetch("/api/blockpreview", {
      method: "POST",
      body: e,
      // Reuse the stringified payload
      headers: {
        "Content-Type": "application/json"
      }
    })).json();
    return c(this, T).values.length > 10 && c(this, T).delete(c(this, T).keys().next().value), c(this, T).set(e, s), s;
  }
  parseBlockScriptsAndAttachListeners() {
    ce(() => {
      var s, a;
      this.manageScripts();
      const e = (s = this.shadowRoot) == null ? void 0 : s.querySelector(".kibp_collaps"), r = (a = this.shadowRoot) == null ? void 0 : a.querySelector(".kibp_content");
      c(this, k).collapsibleBlocks ? e == null || e.addEventListener("click", (i) => {
        e.classList.toggle("active"), r == null || r.classList.toggle("hidden"), i.preventDefault(), i.stopImmediatePropagation();
      }) : (e == null || e.classList.remove("kibp_collaps"), e == null || e.remove());
    }, 100)();
  }
  buildHtml(t) {
    if (h(this, v, !1), t.html === "blockbeam")
      h(this, f, this.blockBeam());
    else {
      const e = t.html.includes("###renderGridAreaSlots"), r = (a) => {
        const i = {};
        return a && a.split(";").forEach((d) => {
          const [u, m] = d.split(":").map((l) => l.trim());
          if (u && m) {
            const l = u.replace(/-([a-z])/g, (b) => b[1].toUpperCase());
            i[l] = m;
          }
        }), i;
      }, s = c(this, k).divInlineStyle ? r(c(this, k).divInlineStyle) : {};
      if (e) {
        const a = this.areas();
        t.html = t.html.replace("###renderGridAreaSlots", a), h(this, f, N`
            <div class="kibp_defaultDivStyle" style=${z(s)}>
              <div class="kibp_collaps"><span class="inactive">- &nbsp;&nbsp; Click to minimize</span><span class="active">+ &nbsp;&nbsp; ${c(this, g)} &nbsp;&nbsp; (Click to maximize)</span></div>
                <div class="kibp_content">
                ${V(t.html)}
                </div>
              </div>
            </div>`);
      } else
        h(this, f, N`
            <div class="kibp_defaultDivStyle" style=${z(s)}>
              <div id="kibp_collapsible">
                <div class="kibp_collaps"><span class="inactive">- &nbsp;&nbsp; Click to minimize</span><span class="active">+ &nbsp;&nbsp; ${c(this, g)} &nbsp;&nbsp; (Click to maximize)</span></div>
                  <div class="kibp_content">
                    ${V(t.html)}
                  </div>
                </div>
              </div>
            </div>`);
    }
  }
  async GetDataTypes() {
    const e = (await Ee.getDocumentTypeById({ id: c(this, E) })).properties.map(async (r) => {
      const s = r.dataType.id;
      let a = y.typeKeys.find((i) => {
        var d;
        return ((d = y.typeDefinitions[i]) == null ? void 0 : d.id) === s;
      });
      if (!a) {
        const i = await Be.getDataTypeById({ id: s });
        a = i.editorAlias, y.typeKeys.push(c(this, E)), y.typeDefinitions[r.alias] = i;
      }
      return a;
    });
    await Promise.all(e);
  }
  manageScripts() {
    var e;
    const t = (e = this.shadowRoot) == null ? void 0 : e.querySelectorAll("script");
    t == null || t.forEach((r) => {
      var a;
      const s = document.createElement("script");
      Array.from(r.attributes).forEach((i) => {
        s.setAttribute(i.name, i.value);
      }), r.src ? s.src = r.src : s.textContent = r.textContent, (a = r == null ? void 0 : r.parentNode) == null || a.replaceChild(s, r);
    });
  }
  areas() {
    return `
      <umb-ref-grid-block standalone href="${c(this, M)}">
        <span style="margin-right: 20px">${c(this, g)}</span> ${c(this, v) ? c(this, G) : ""}
        <umb-block-grid-areas-container slot="areas"></umb-block-grid-areas-container>
      </umb-ref-grid-block>
      `;
  }
  blockBeam() {
    return N`
    <umb-ref-grid-block standalone href="${c(this, j)}">
      <umb-icon slot="icon" .name=${c(this, H)}></umb-icon>
      <umb-ufm-render inline .markdown=${c(this, g)} .value=${c(this, W)}></umb-ufm-render>
      ${c(this, v) ? c(this, G) : ""}
		</umb-ref-grid-block>`;
  }
  render() {
    return N`${c(this, f)}`;
  }
};
A = /* @__PURE__ */ new WeakMap();
k = /* @__PURE__ */ new WeakMap();
O = /* @__PURE__ */ new WeakMap();
q = /* @__PURE__ */ new WeakMap();
_ = /* @__PURE__ */ new WeakMap();
U = /* @__PURE__ */ new WeakMap();
I = /* @__PURE__ */ new WeakMap();
P = /* @__PURE__ */ new WeakMap();
C = /* @__PURE__ */ new WeakMap();
B = /* @__PURE__ */ new WeakMap();
F = /* @__PURE__ */ new WeakMap();
g = /* @__PURE__ */ new WeakMap();
j = /* @__PURE__ */ new WeakMap();
M = /* @__PURE__ */ new WeakMap();
G = /* @__PURE__ */ new WeakMap();
v = /* @__PURE__ */ new WeakMap();
f = /* @__PURE__ */ new WeakMap();
H = /* @__PURE__ */ new WeakMap();
W = /* @__PURE__ */ new WeakMap();
E = /* @__PURE__ */ new WeakMap();
T = /* @__PURE__ */ new WeakMap();
w = /* @__PURE__ */ new WeakMap();
D = /* @__PURE__ */ new WeakMap();
y.typeKeys = [];
y.typeDefinitions = {};
y.styles = ae`
    .kibp_content.hidden {
      height: 0;
      overflow:hidden;
    }

    .kibp_defaultDivStyle {
      border: 1px solid var(--uui-color-border,#d8d7d9);
      min-height: 50px; box-sizing: border-box;
    }

    #kibp_collapsible:hover .kibp_collaps {
      height: 25px;
    }

    .kibp_collaps {
      height: 0px;
      width: 150px;
      background-color: #1b264f;
      transition: all ease 0.4s;
      color: white;
      font-weight: bold;
      position: absolute;
      top: 0;
      font-size: 12px;
      overflow: hidden;
      display: flex;
      align-items: center;
      opacity: 0.8;
      cursor: pointer;
    }

    .kibp_collaps span {
      margin-left: 10px;
    }

    .kibp_collaps .active {
      display: none;
    }

    .kibp_collaps.active {
      background-color: #86a0ff;
      height: 50px !important;
      width: 100%;
      position: initial;
    }

    .kibp_collaps.active .inactive {
      display: none;
    }

    .kibp_collaps.active .active {
      display: inline;
    }
  `;
y = Ne([
  ie("knowit-instant-block-preview")
], y);
const je = y;
export {
  y as InstantBlockPreview,
  je as default
};
//# sourceMappingURL=knowit-instant-block-preview-sDCLc6pJ.js.map
