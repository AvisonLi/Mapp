import axios from 'axios';
import { initDB, insertSchools, getSchoolsFromDB } from './db';

const API_URL =
  'https://www.edb.gov.hk/attachment/en/student-parents/sch-info/sch-search/sch-location-info/SCH_LOC_EDB.json';

export const getSchools = async () => {
  return new Promise((resolve, reject) => {
    initDB();

    getSchoolsFromDB(async (data) => {
      if (data.length > 0) {
        console.log('Loaded schools from DB:', data.length);
        resolve(data);
      } else {
        try {
          const response = await axios.get(API_URL);
          const schools = response.data.schools || response.data; // handle nested JSON
          insertSchools(schools);
          console.log('Fetched and inserted schools:', schools.length);
          resolve(schools);
        } catch (error) {
          console.error('Error fetching schools:', error);
          reject(error);
        }
      }
    });
  });
};
