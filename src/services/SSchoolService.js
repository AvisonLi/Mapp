export const getSchools = async () => {
  try {
    const response = await fetch(
      "https://www.edb.gov.hk/attachment/en/student-parents/sch-info/sch-search/sch-location-info/SCH_LOC_EDB.json"
    );

    // Check if response is OK
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("Fetched schools:", data);

    // If the JSON is an object with a property, adjust here
    return Array.isArray(data) ? data : data.schools || [];
  } catch (error) {
    console.error("Error fetching schools:", error);
    return [];
  }
};
