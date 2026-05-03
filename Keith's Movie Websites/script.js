// 1. CONSTANTS AND API CONFIGURATION
// ==========================================

// Your TMDB API Key
const API_KEY = "53faa324db963cd36ad0bfad61a129e9";

// Base URL for all TMDB API requests
const BASE_URL = "https://api.themoviedb.org/3";

// Base URL for TMDB Images (used to load the posters and background banners)
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/original";

// Dictionary of API endpoints for different genres
const requests = {
    fetchCamelotOriginals: `/discover/tv?api_key=${API_KEY}&with_networks=213`, // Using Netflix's network ID for high-quality TV shows
    fetchTrending: `/trending/all/week?api_key=${API_KEY}&language=en-US`,
    fetchAction: `/discover/movie?api_key=${API_KEY}&with_genres=28`,
    fetchSciFi: `/discover/movie?api_key=${API_KEY}&with_genres=878`,
    fetchHorror: `/discover/movie?api_key=${API_KEY}&with_genres=27`,
    fetchRomance: `/discover/movie?api_key=${API_KEY}&with_genres=10749`,
    fetchAnimation: `/discover/movie?api_key=${API_KEY}&with_genres=16`,
    fetchDocumentaries: `/discover/movie?api_key=${API_KEY}&with_genres=99`
};

// ==========================================
// 2. SLICK NAVBAR SCROLL EFFECT
// ==========================================
const navbar = document.getElementById("navbar");

window.addEventListener("scroll", () => {
    // Add the slick black/glassmorphism class when scrolled past 50px
    if (window.scrollY > 50) {
        navbar.classList.add("nav__black");
    } else {
        navbar.classList.remove("nav__black");
    }
});

// ==========================================
// 3. UTILITY FUNCTIONS
// ==========================================

// Function to truncate long movie descriptions so they fit nicely in the banner
function truncate(string, n) {
    return string?.length > n ? string.substr(0, n - 1) + '...' : string;
}

// ==========================================
// 4. DATA FETCHING AND DOM MANIPULATION
// ==========================================

// Fetch and Setup the Hero Banner
async function setupBanner() {
    try {
        // Fetch Camelot Originals (or Trending) for the main banner
        const response = await fetch(`${BASE_URL}${requests.fetchCamelotOriginals}`);
        const data = await response.json();

        // Pick a random movie/show from the fetched results
        const movies = data.results;
        const randomMovie = movies[Math.floor(Math.random() * movies.length)];

        // Get DOM elements
        const bannerElement = document.getElementById('banner');
        const titleElement = document.getElementById('banner__title');
        const descriptionElement = document.getElementById('banner__description');

        // Apply the real data to the HTML
        // Use backdrop_path for the wide, high-res background image
        if (randomMovie.backdrop_path) {
            bannerElement.style.backgroundImage = `url("${IMAGE_BASE_URL}${randomMovie.backdrop_path}")`;
        }
       
        // TMDB returns titles differently depending on if it's a TV show or Movie
        titleElement.innerText = randomMovie.title || randomMovie.name || randomMovie.original_name;
       
        // Truncate the description to 150 characters to keep the UI clean
        descriptionElement.innerText = truncate(randomMovie.overview, 150);

    } catch (error) {
        console.error("Failed to fetch banner data:", error);
    }
}

// Fetch and Render Movie Rows Dynamically
async function renderMovieRows() {
    const mainContent = document.getElementById('main-content');

    // Array defining our row structures
    const rowCategories =[
        { title: "CAMELOT ORIGINALS", endpoint: requests.fetchCamelotOriginals, isLarge: true },
        { title: "Trending Now", endpoint: requests.fetchTrending, isLarge: false },
        { title: "Sci-Fi & Fantasy", endpoint: requests.fetchSciFi, isLarge: false },
        { title: "Action & Adventure", endpoint: requests.fetchAction, isLarge: false },
        { title: "Chilling Horror", endpoint: requests.fetchHorror, isLarge: false },
        { title: "Romance & Drama", endpoint: requests.fetchRomance, isLarge: false },
        { title: "Anime & Animation", endpoint: requests.fetchAnimation, isLarge: false },
        { title: "Documentaries", endpoint: requests.fetchDocumentaries, isLarge: false }
    ];

    // Loop through each category and fetch its specific movies
    for (const category of rowCategories) {
        try {
            const response = await fetch(`${BASE_URL}${category.endpoint}`);
            const data = await response.json();
            const movies = data.results;

            // 1. Create Row Wrapper
            const rowDiv = document.createElement('div');
            rowDiv.classList.add('row');

            // 2. Create Row Title
            const titleElement = document.createElement('h2');
            titleElement.classList.add('row__title');
            titleElement.innerText = category.title;
            rowDiv.appendChild(titleElement);

            // 3. Create Posters Container
            const postersDiv = document.createElement('div');
            postersDiv.classList.add('row__posters');

            // 4. Create and append images for each movie fetched
            movies.forEach(movie => {
                // Determine which image path to use (posters for large rows, backdrops for standard rows)
                const imagePath = category.isLarge ? movie.poster_path : movie.backdrop_path;

                // Ensure the movie actually has an image before rendering it
                if (imagePath) {
                    const imgElement = document.createElement('img');
                    imgElement.src = `${IMAGE_BASE_URL}${imagePath}`;
                    imgElement.alt = movie.title || movie.name;
                   
                    // Apply CSS classes for layout and slick hover effects
                    imgElement.classList.add('row__poster');
                    if (category.isLarge) {
                        imgElement.classList.add('row__posterLarge');
                    }

                    postersDiv.appendChild(imgElement);
                }
            });

            // 5. Append everything to the main content area
            rowDiv.appendChild(postersDiv);
            mainContent.appendChild(rowDiv);

        } catch (error) {
            console.error(`Failed to fetch data for ${category.title}:`, error);
        }
    }
}

// ==========================================
// 5. INITIALIZE THE APPLICATION
// ==========================================
setupBanner();
renderMovieRows(); 
