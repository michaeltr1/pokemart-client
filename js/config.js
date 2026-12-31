const LINKEDIN_URL = "https://www.linkedin.com/in/michael-trevino-9b8838437/";
const GITHUB_URL = "https://github.com/michaeltr1";

const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

const config = {
    baseUrl: isLocal
        ? 'http://localhost:8080'
        : 'https://pokemart-api-qpde.onrender.com',
    linkedinUrl: LINKEDIN_URL,
    githubUrl: GITHUB_URL
};
