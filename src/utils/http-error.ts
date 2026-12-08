export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const badRequest = (message: string) => new HttpError(400, message);
export const forbidden = (message = "You don't have access") =>
  new HttpError(403, message);
export const notFound = (message = "Not found") => new HttpError(404, message);
