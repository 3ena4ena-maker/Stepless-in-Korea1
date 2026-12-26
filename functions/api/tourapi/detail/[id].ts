import {
  PagesFunctionContext,
  buildTourApiDetailPayload,
  createJsonResponse,
} from '../../../../src/services/tourApiEdgeHelper';

export const onRequestGet = async (
  context: PagesFunctionContext<{ id?: string }>
): Promise<Response> => {
  const rawId = typeof context.params?.id === 'string' ? context.params.id : '';
  const placeId = decodeURIComponent(rawId).trim();
  const payload = await buildTourApiDetailPayload(placeId, context.env);
  return createJsonResponse(payload, 'public, max-age=300, s-maxage=600');
};
