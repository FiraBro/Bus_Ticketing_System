import { sleep } from '../utils/helpers';
import { MOCK_ROUTES } from '../utils/mockData';

export const getRoutes = async () => {
  await sleep(400);
  return [...MOCK_ROUTES];
};

export const createRoute = async (data) => {
  await sleep(600);
  const r = { id: 'R' + Date.now(), ...data, stops: [] };
  MOCK_ROUTES.push(r);
  return r;
};
