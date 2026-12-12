export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
export interface Request {
    url: string;
    method: HttpMethod;
    requestBody?: string;
    headers?: Record<string, string>;
    //response?: Tresponse;
}
