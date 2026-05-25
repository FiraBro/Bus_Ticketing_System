import { sleep } from '../utils/helpers';
import { MOCK_BUSES } from '../utils/mockData';

export const getBuses = async () => {
  await sleep(400);
  return [...MOCK_BUSES];
};

export const createBus = async (data) => {
  await sleep(600);
  const b = { id: 'B' + Date.now(), ...data };
  MOCK_BUSES.push(b);
  return b;
};
