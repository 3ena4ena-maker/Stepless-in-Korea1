import {
  PagesFunctionContext,
  buildTourApiSearchPayload,
  createJsonResponse,
} from '../../../src/services/tourApiEdgeHelper';

export const onRequestGet = async (context: PagesFunctionContext): Promise<Response> => {
  const url = new URL(context.request.url);
  const keyword = url.searchParams.get('keyword') || '';
  const payload = await buildTourApiSearchPayload(keyword, context.env);
  return createJsonResponse(payload, 'public, max-age=120, s-maxage=300');
};
