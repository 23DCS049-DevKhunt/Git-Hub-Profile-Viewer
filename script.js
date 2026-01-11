document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('search-btn');
    const usernameInput = document.getElementById('username');
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const profile = document.getElementById('profile');
    const reposSection = document.getElementById('repos-section');
    const followersSection = document.getElementById('followers-section');

    searchBtn.addEventListener('click', () => {
        const username = usernameInput.value.trim();
        if (username) {
            searchUser(username);
        }
    });

    usernameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const username = usernameInput.value.trim();
            if (username) {
                searchUser(username);
            }
        }
    });

    async function searchUser(username) {
        showLoading();
        hideError();
        hideProfile();
        hideRepos();
        hideFollowers();

        try {
            const userResponse = await fetch(`https://api.github.com/users/${username}`);
            if (!userResponse.ok) {
                throw new Error('User not found');
            }
            const userData = await userResponse.json();

            displayProfile(userData);

            // Fetch repos and followers in parallel
            const [reposResponse, followersResponse] = await Promise.all([
                fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=10`),
                fetch(`https://api.github.com/users/${username}/followers?per_page=10`)
            ]);

            if (reposResponse.ok) {
                const reposData = await reposResponse.json();
                displayRepos(reposData);
            }

            if (followersResponse.ok) {
                const followersData = await followersResponse.json();
                displayFollowers(followersData);
            }

        } catch (err) {
            showError(err.message);
        } finally {
            hideLoading();
        }
    }

    function displayProfile(user) {
        document.getElementById('avatar').src = user.avatar_url;
        document.getElementById('name').textContent = user.name || user.login;
        document.getElementById('bio').textContent = user.bio || 'No bio available';
        document.getElementById('followers').textContent = user.followers;
        document.getElementById('following').textContent = user.following;
        document.getElementById('repos').textContent = user.public_repos;
        document.getElementById('profile-link').href = user.html_url;
        showProfile();
    }

    function displayRepos(repos) {
        const reposContainer = document.getElementById('repos');
        reposContainer.innerHTML = '';

        repos.forEach(repo => {
            const repoCard = document.createElement('div');
            repoCard.className = 'repo-card';
            repoCard.innerHTML = `
                <h4>${repo.name}</h4>
                <p>${repo.description || 'No description'}</p>
                <div class="repo-stats">
                    <span>⭐ ${repo.stargazers_count}</span>
                    <span>🍴 ${repo.forks_count}</span>
                    <span>${repo.language || 'N/A'}</span>
                </div>
            `;
            reposContainer.appendChild(repoCard);
        });

        showRepos();
    }

    function displayFollowers(followers) {
        const followersContainer = document.getElementById('followers-list');
        followersContainer.innerHTML = '';

        followers.forEach(follower => {
            const followerCard = document.createElement('div');
            followerCard.className = 'follower-card';
            followerCard.innerHTML = `
                <img src="${follower.avatar_url}" alt="${follower.login}">
                <h4>${follower.login}</h4>
                <a href="${follower.html_url}" target="_blank">View Profile</a>
            `;
            followersContainer.appendChild(followerCard);
        });

        showFollowers();
    }

    function showLoading() {
        loading.classList.remove('hidden');
    }

    function hideLoading() {
        loading.classList.add('hidden');
    }

    function showError(message) {
        error.textContent = message;
        error.classList.remove('hidden');
    }

    function hideError() {
        error.classList.add('hidden');
    }

    function showProfile() {
        profile.classList.remove('hidden');
    }

    function hideProfile() {
        profile.classList.add('hidden');
    }

    function showRepos() {
        reposSection.classList.remove('hidden');
    }

    function hideRepos() {
        reposSection.classList.add('hidden');
    }

    function showFollowers() {
        followersSection.classList.remove('hidden');
    }

    function hideFollowers() {
        followersSection.classList.add('hidden');
    }
});