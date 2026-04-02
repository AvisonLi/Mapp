import SQLite from 'react-native-sqlite-2';

// Open or create the database
const db = SQLite.openDatabase('schools.db', '1.0', 'SchoolsDB', 200000);

export const initDB = () => {
  db.transaction(tx => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS schools (
        id INTEGER PRIMARY KEY NOT NULL,
        school_name TEXT,
        district TEXT,
        address TEXT,
        telephone TEXT
      );`
    );
  });
};

export const insertSchools = (schools) => {
  db.transaction(tx => {
    schools.forEach(school => {
      tx.executeSql(
        'INSERT INTO schools (school_name, district, address, telephone) VALUES (?, ?, ?, ?)',
        [
          school.school_name || '',
          school.district || '',
          school.address || '',
          school.telephone || ''
        ]
      );
    });
  });
};

export const getSchoolsFromDB = (callback) => {
  db.transaction(tx => {
    tx.executeSql('SELECT * FROM schools', [], (tx, results) => {
      const rows = results.rows;
      let schools = [];
      for (let i = 0; i < rows.length; i++) {
        schools.push(rows.item(i));
      }
      // Deduplicate by school_name
      const unique = schools.filter(
        (s, index, self) =>
          index === self.findIndex(t => t.school_name === s.school_name)
      );
      callback(unique);
    });
  });
};

