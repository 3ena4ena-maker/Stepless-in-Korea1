import {
  PagesFunctionContext,
  buildTourApiHealthPayload,
  createJsonResponse,
} from '../../../src/services/tourApiEdgeHelper';

export const onRequestGet = async (context: PagesFunctionContext): Promise<Response> => {
  const payload = await buildTourApiHealthPayload(context.env);
  return createJsonResponse(payload, 'public, max-age=300, s-maxage=900');
};
