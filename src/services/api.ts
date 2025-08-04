// Define the API endpoint
const API_BASE_URL = 'http://localhost:8000/api';

// Function to fetch data from the API
export async function fetchData(endpoint: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/${endpoint}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching data:', error);
    throw error;
  }
}

// Function to fetch motion data
export async function fetchMotionData() {
  return await fetchData('motioner/timeline/total');
}

// Main search function
export async function searchMotions(query: string, querymode: string = 'exact', party: string[] = []) {
  try {
    const query2 = party.length > 0 ? `${query} parti:${party.join(' ')}` : query;
    const response = await fetch(`${API_BASE_URL}/motioner/timeline/search?searchPhrase=${encodeURIComponent(query2)}&queryMode=${encodeURIComponent(querymode)}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error searching motions:', error);
    throw error;
  }
}

// Hits function to fetch hits
export async function fetchHits(query: string, querymode: string = 'exact', startDate: string = '1971', endDate: string = '2020', party: string[] = [], currentOffset: number = 0) {
  try {
    const query2 = party.length > 0 ? `${query} parti:${party.join(' ')}` : query;
    const response = await fetch(`${API_BASE_URL}/motioner/hits?searchPhrase=${encodeURIComponent(query2)}&queryMode=${encodeURIComponent(querymode)}&startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}&fromIndex=${currentOffset}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching hits:', error);
    throw error;
  }
}

// Party search function
export async function searchParty(query: string, querymode: string = 'exact', startDate: string = '1971', endDate: string = '2020', party: string[] = []) {
  try {
    const query2 = party.length > 0 ? `${query} parti:${party.join(' ')}` : query;
    const response = await fetch(`${API_BASE_URL}/motioner/barchart/parties?searchPhrase=${encodeURIComponent(query2)}&queryMode=${encodeURIComponent(querymode)}&startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error searching party:', error);
    throw error;
  }
}

// Regering.json
export async function fetchRegeringData() {
  //return await fetch("https://riksdagsmotioner.dh.gu.se/regering.json");
  return (await fetch('src/assets/regering.json')).json();
}
