/**
 * OMDB API Integration for fetching IMDB movie data
 * Get a free API key from: http://www.omdbapi.com/apikey.aspx
 */

const OMDB_API_KEY = process.env.OMDB_API_KEY || '';
const OMDB_BASE_URL = 'http://www.omdbapi.com/';

/**
 * Search for a movie by title
 * @param {string} title - Movie title to search for
 * @returns {Promise<Object|null>} Movie data or null if not found
 */
export async function searchMovie(title) {
    if (!OMDB_API_KEY) {
        console.log('⚠️ OMDB_API_KEY not set - IMDB data will not be fetched');
        return null;
    }

    try {
        // Clean up the title - remove year patterns, file extensions, etc.
        const cleanTitle = title
            .replace(/\.(mp4|mkv|avi|mov|webm|flv)$/i, '') // Remove extensions
            .replace(/\[.*?\]/g, '')  // Remove brackets
            .replace(/\(.*?\)/g, '')  // Remove parentheses
            .replace(/\d{4}$/g, '')   // Remove year at end
            .replace(/[-_.]/g, ' ')   // Replace separators with spaces
            .trim();

        const url = `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&t=${encodeURIComponent(cleanTitle)}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.Response === 'True') {
            return {
                imdbId: data.imdbID,
                rating: data.imdbRating,
                year: data.Year,
                genre: data.Genre,
                plot: data.Plot,
                poster: data.Poster !== 'N/A' ? data.Poster : null,
                title: data.Title,
                director: data.Director,
                actors: data.Actors,
                runtime: data.Runtime
            };
        } else {
            console.log(`📽️ No IMDB match found for: "${cleanTitle}"`);
            return null;
        }
    } catch (error) {
        console.error('❌ OMDB API error:', error.message);
        return null;
    }
}

/**
 * Get movie details by IMDB ID
 * @param {string} imdbId - IMDB ID (e.g., "tt0111161")
 * @returns {Promise<Object|null>} Movie data or null if not found
 */
export async function getMovieById(imdbId) {
    if (!OMDB_API_KEY) {
        return null;
    }

    try {
        const url = `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&i=${encodeURIComponent(imdbId)}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.Response === 'True') {
            return {
                imdbId: data.imdbID,
                rating: data.imdbRating,
                year: data.Year,
                genre: data.Genre,
                plot: data.Plot,
                poster: data.Poster !== 'N/A' ? data.Poster : null,
                title: data.Title,
                director: data.Director,
                actors: data.Actors,
                runtime: data.Runtime
            };
        }
        return null;
    } catch (error) {
        console.error('❌ OMDB API error:', error.message);
        return null;
    }
}

/**
 * Check if OMDB API is configured
 * @returns {boolean} True if API key is set
 */
export function isOmdbConfigured() {
    return !!OMDB_API_KEY;
}
