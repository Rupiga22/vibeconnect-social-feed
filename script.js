/* =====================================================
   VIBECONNECT - ADVANCED SOCIAL NETWORKING PLATFORM
   Complete Frontend Application
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ================================================
    // 1. CONFIGURATION & ELEMENTS
    // ================================================

    const $ = id => document.getElementById(id);

    const STORAGE = {
        posts: "vibeconnect_posts",
        profile: "vibeconnect_profile",
        bookmarks: "vibeconnect_bookmarks",
        following: "vibeconnect_following",
        notifications: "vibeconnect_notifications",
        theme: "vibeconnect_theme",
        stories: "vibeconnect_stories"
    };

    const CURRENT_USER = {
        username: "alexmorgan",
        defaultName: "Alex Morgan",
        defaultAvatar: "https://i.pravatar.cc/100?img=12"
    };

    const state = {
        posts: [],
        profile: {},
        bookmarks: [],
        following: [],
        notifications: [],
        stories: [],
        activeCommentPost: null,
        editingPost: null,
        selectedImage: null,
        feedMode: "home",
        search: "",
        filter: "latest",
        visiblePosts: 10
    };

    // ================================================
    // 2. STORAGE HELPERS
    // ================================================

    function readStorage(key, fallback) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : fallback;
        } catch (error) {
            console.error("Storage read error:", error);
            return fallback;
        }
    }

    function saveStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            showToast(
                "Storage is full. Try removing some large images.",
                "error"
            );
            return false;
        }
    }

    // ================================================
    // 3. PROFILE INITIALIZATION
    // ================================================

    state.profile = readStorage(STORAGE.profile, {
        name: CURRENT_USER.defaultName,
        username: CURRENT_USER.username,
        bio: "Creating moments and sharing positive vibes ✨",
        avatar: CURRENT_USER.defaultAvatar
    });

    state.bookmarks = readStorage(STORAGE.bookmarks, []);
    state.following = readStorage(STORAGE.following, []);
    state.notifications = readStorage(STORAGE.notifications, []);
    state.stories = readStorage(STORAGE.stories, []);

    // ================================================
    // 4. INITIAL SAMPLE POSTS
    // ================================================

    const samplePosts = [
        {
            id: "sample-1",
            username: "sophiarose",
            name: "Sophia Rose",
            avatar: "https://i.pravatar.cc/100?img=47",
            verified: true,
            text: "Somewhere between the mountains and the sky, I found a little peace. 🌿✨ #TravelDiaries #Nature",
            image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1000",
            likes: 128,
            liked: false,
            comments: [
                {
                    id: "c1",
                    username: "daniel",
                    name: "Daniel Smith",
                    avatar: "https://i.pravatar.cc/100?img=11",
                    text: "Absolutely beautiful!",
                    date: Date.now() - 3600000
                }
            ],
            shares: 12,
            createdAt: Date.now() - 7200000
        },
        {
            id: "sample-2",
            username: "danielsmith",
            name: "Daniel Smith",
            avatar: "https://i.pravatar.cc/100?img=11",
            verified: false,
            text: "Small steps every day lead to amazing results. Keep learning, keep growing! 🚀 #Motivation #FutureTech",
            image: "",
            likes: 86,
            liked: false,
            comments: [],
            shares: 7,
            createdAt: Date.now() - 18000000
        },
        {
            id: "sample-3",
            username: "emmawilson",
            name: "Emma Wilson",
            avatar: "https://i.pravatar.cc/100?img=44",
            verified: true,
            text: "A little creativity can turn an ordinary day into something extraordinary. 🎨 #Photography #Creativity",
            image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1000",
            likes: 204,
            liked: false,
            comments: [],
            shares: 18,
            createdAt: Date.now() - 30000000
        },
        {
            id: "sample-4",
            username: "noahwalker",
            name: "Noah Walker",
            avatar: "https://i.pravatar.cc/100?img=13",
            verified: false,
            text: "Technology is not just about machines. It's about the possibilities we create with them. 💡 #FutureTech",
            image: "",
            likes: 64,
            liked: false,
            comments: [],
            shares: 4,
            createdAt: Date.now() - 45000000
        }
    ];

    state.posts = readStorage(STORAGE.posts, null);

    if (!Array.isArray(state.posts)) {
        state.posts = samplePosts;
        saveStorage(STORAGE.posts, state.posts);
    }

    // ================================================
    // 5. USER INTERFACE HELPERS
    // ================================================

    function showToast(message, type = "success") {
        const container = $("toastContainer");
        if (!container) return;

        const toast = document.createElement("div");
        toast.className = `toast ${type}`;
        toast.textContent = message;

        container.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    function refreshIcons() {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    function openModal(id) {
        const modal = $(id);
        if (modal) {
            modal.classList.add("active");
            document.body.style.overflow = "hidden";
        }
    }

    function closeModal(id) {
        const modal = $(id);
        if (modal) {
            modal.classList.remove("active");
        }

        if (!document.querySelector(".modal-overlay.active")) {
            document.body.style.overflow = "";
        }
    }

    document.querySelectorAll("[data-close]").forEach(button => {
        button.addEventListener("click", () => {
            closeModal(button.dataset.close);
        });
    });

    document.querySelectorAll(".modal-overlay").forEach(modal => {
        modal.addEventListener("click", event => {
            if (event.target === modal) {
                closeModal(modal.id);
            }
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            document.querySelectorAll(".modal-overlay.active").forEach(modal => {
                closeModal(modal.id);
            });
        }

        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            $("globalSearch")?.focus();
        }
    });

    function formatTime(timestamp) {
        const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));

        if (seconds < 60) return "Just now";
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

        return new Date(timestamp).toLocaleDateString("en-IN");
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;

        return element;
    }

    function createIcon(name) {
        const icon = document.createElement("i");
        icon.setAttribute("data-lucide", name);
        return icon;
    }

    // ================================================
    // 6. PROFILE DISPLAY
    // ================================================

    function updateProfileDisplay() {
        const profile = state.profile;

        const avatarElements = [
            $("sidebarAvatar"),
            $("topProfileBtn")?.querySelector("img"),
            $("widgetUsername")?.parentElement?.querySelector("img"),
            document.querySelector(".quick-post-top img"),
            document.querySelector(".modal-user img"),
            $("commentForm")?.querySelector("img")
        ];

        avatarElements.forEach(image => {
            if (image) {
                image.src = profile.avatar;
            }
        });

        if ($("sidebarUsername")) {
            $("sidebarUsername").textContent = profile.name;
        }

        if ($("widgetUsername")) {
            $("widgetUsername").textContent = profile.name;
        }

        if ($("profileName")) {
            $("profileName").value = profile.name;
        }

        if ($("profileBio")) {
            $("profileBio").value = profile.bio;
        }

        if ($("profileAvatar")) {
            $("profileAvatar").value =
                profile.avatar.startsWith("http") ? profile.avatar : "";
        }

        document.querySelectorAll(".profile-bio").forEach(element => {
            element.textContent = profile.bio;
        });

        const myPosts = state.posts.filter(
            post => post.username === CURRENT_USER.username
        );

        if ($("myPostCount")) {
            $("myPostCount").textContent = myPosts.length;
        }
    }

    // ================================================
    // 7. NOTIFICATION SYSTEM
    // ================================================

    function addNotification(message, icon = "bell") {
        state.notifications.unshift({
            id: Date.now().toString() + Math.random(),
            message,
            icon,
            time: Date.now(),
            read: false
        });

        state.notifications = state.notifications.slice(0, 50);

        saveStorage(STORAGE.notifications, state.notifications);

        renderNotifications();
    }

    function renderNotifications() {
        const container = $("notificationsList");
        if (!container) return;

        container.innerHTML = "";

        if (state.notifications.length === 0) {
            container.appendChild(
                createElement("div", "empty-state", "You're all caught up!")
            );
        }

        state.notifications.forEach(notification => {
            const item = createElement(
                "div",
                `notification-item ${notification.read ? "" : "unread"}`
            );

            item.appendChild(createIcon(notification.icon));

            const content = document.createElement("div");
            const message = createElement("p", "", notification.message);
            const time = createElement(
                "small",
                "",
                formatTime(notification.time)
            );

            content.append(message, time);
            item.appendChild(content);

            item.addEventListener("click", () => {
                notification.read = true;
                saveStorage(STORAGE.notifications, state.notifications);
                renderNotifications();
            });

            container.appendChild(item);
        });

        const unread = state.notifications.filter(item => !item.read).length;

        if ($("notificationBadge")) {
            $("notificationBadge").textContent = unread;
            $("notificationBadge").style.display = unread ? "grid" : "none";
        }

        if ($("topNotificationBtn")) {
            const dot = $("topNotificationBtn").querySelector(".notification-dot");
            if (dot) dot.style.display = unread ? "block" : "none";
        }
    }

    $("markAllReadBtn")?.addEventListener("click", () => {
        state.notifications.forEach(item => item.read = true);

        saveStorage(STORAGE.notifications, state.notifications);
        renderNotifications();

        showToast("All notifications marked as read.");
    });

    function openNotifications() {
        renderNotifications();
        openModal("notificationsModal");
    }

    $("topNotificationBtn")?.addEventListener("click", openNotifications);

    $("topNotificationBtn")?.addEventListener("keydown", event => {
        if (event.key === "Enter") openNotifications();
    });

    document.querySelectorAll(
        '[data-page="notifications"]'
    ).forEach(link => {
        link.addEventListener("click", openNotifications);
    });

    // ================================================
    // 8. POST RENDERING
    // ================================================

    function renderPosts() {
        const container = $("postsContainer");
        if (!container) return;

        container.innerHTML = "";

        let posts = [...state.posts];

        if (state.feedMode === "bookmarks") {
            posts = posts.filter(post => state.bookmarks.includes(post.id));
        }

        if (state.feedMode === "profile") {
            posts = posts.filter(
                post => post.username === CURRENT_USER.username
            );
        }

        if (state.feedMode === "following") {
            posts = posts.filter(
                post => state.following.includes(post.username) ||
                    post.username === CURRENT_USER.username
            );
        }

        if (state.search) {
            const query = state.search.toLowerCase();

            posts = posts.filter(post =>
                post.text.toLowerCase().includes(query) ||
                post.name.toLowerCase().includes(query) ||
                post.username.toLowerCase().includes(query)
            );
        }

        if (state.filter === "trending") {
            posts.sort((a, b) => b.likes - a.likes);
        } else {
            posts.sort((a, b) => b.createdAt - a.createdAt);
        }

        const totalPosts = posts.length;

        posts = posts.slice(0, state.visiblePosts);

        if (posts.length === 0) {
            const empty = createElement(
                "div",
                "empty-state",
                state.feedMode === "bookmarks"
                    ? "No saved posts yet. Bookmark something you like!"
                    : "No posts found. Be the first to share something!"
            );

            container.appendChild(empty);
        }

        posts.forEach(post => {
            container.appendChild(createPostCard(post));
        });

        if ($("loadMoreBtn")) {
            $("loadMoreBtn").style.display =
                totalPosts > state.visiblePosts ? "flex" : "none";
        }

        updateProfileDisplay();
        refreshIcons();
    }

    function createPostCard(post) {
        const card = createElement("article", "post-card");
        card.dataset.postId = post.id;

        // HEADER
        const header = createElement("div", "post-header");

        const avatar = createElement("img", "post-avatar");
        avatar.src = post.avatar;
        avatar.alt = post.name;

        const info = createElement("div", "post-user-info");

        const name = createElement("h4");
        name.textContent = post.name;

        if (post.verified) {
            const badge = createElement("span", "verified-badge", "✓");
            name.appendChild(badge);
        }

        const username = createElement(
            "span",
            "",
            `@${post.username} · ${formatTime(post.createdAt)}`
        );

        info.append(name, username);
        header.append(avatar, info);

        const menu = createElement("button", "post-menu-btn");
        menu.type = "button";
        menu.setAttribute("aria-label", "Post options");
        menu.appendChild(createIcon("more-horizontal"));

        menu.addEventListener("click", () => {
            showPostMenu(post);
        });

        header.appendChild(menu);
        card.appendChild(header);

        // TEXT
        const content = createElement("p", "post-content");
        content.textContent = post.text;
        card.appendChild(content);

        // IMAGE
        if (post.image) {
            const image = createElement("img", "post-image");
            image.src = post.image;
            image.alt = "Post image";
            image.loading = "lazy";

            image.addEventListener("error", () => {
                image.style.display = "none";
            });

            card.appendChild(image);
        }

        // STATS
        const stats = createElement("div", "post-stats");

        const likes = createElement("span", "", `${post.likes} likes`);
        const comments = createElement(
            "span",
            "",
            `${post.comments.length} comments · ${post.shares} shares`
        );

        stats.append(likes, comments);
        card.appendChild(stats);

        // ACTIONS
        const actions = createElement("div", "post-actions");

        const likeButton = createElement(
            "button",
            `post-action-btn ${post.liked ? "liked" : ""}`
        );

        likeButton.appendChild(createIcon("heart"));
        likeButton.appendChild(document.createTextNode("Like"));

        likeButton.addEventListener("click", () => {
            toggleLike(post.id);
        });

        const commentButton = createElement("button", "post-action-btn");
        commentButton.appendChild(createIcon("message-circle"));
        commentButton.appendChild(document.createTextNode("Comment"));

        commentButton.addEventListener("click", () => {
            openComments(post.id);
        });

        const shareButton = createElement("button", "post-action-btn");
        shareButton.appendChild(createIcon("share-2"));
        shareButton.appendChild(document.createTextNode("Share"));

        shareButton.addEventListener("click", () => {
            sharePost(post);
        });

        const bookmarkButton = createElement(
            "button",
            `post-action-btn ${state.bookmarks.includes(post.id) ? "bookmarked" : ""}`
        );

        bookmarkButton.appendChild(createIcon("bookmark"));

        bookmarkButton.addEventListener("click", () => {
            toggleBookmark(post.id);
        });

        actions.append(likeButton, commentButton, shareButton, bookmarkButton);

        card.appendChild(actions);

        return card;
    }

    // ================================================
    // 9. LIKE SYSTEM
    // ================================================

    function toggleLike(postId) {
        const post = state.posts.find(item => item.id === postId);
        if (!post) return;

        post.liked = !post.liked;

        post.likes = Math.max(
            0,
            post.likes + (post.liked ? 1 : -1)
        );

        if (post.liked && post.username !== CURRENT_USER.username) {
            addNotification(
                `${state.profile.name} liked a post.`,
                "heart"
            );
        }

        saveStorage(STORAGE.posts, state.posts);
        renderPosts();
    }

    // ================================================
    // 10. BOOKMARK SYSTEM
    // ================================================

    function toggleBookmark(postId) {
        const exists = state.bookmarks.includes(postId);

        if (exists) {
            state.bookmarks = state.bookmarks.filter(id => id !== postId);
            showToast("Post removed from bookmarks.");
        } else {
            state.bookmarks.push(postId);
            showToast("Post saved successfully!");
        }

        saveStorage(STORAGE.bookmarks, state.bookmarks);
        renderPosts();
    }

    // ================================================
    // 11. CREATE POST
    // ================================================

    function openComposer() {
        state.editingPost = null;
        state.selectedImage = null;

        if ($("postForm")) $("postForm").reset();
        if ($("postText")) $("postText").value = "";
        if ($("imagePreview")) $("imagePreview").innerHTML = "";
        if ($("characterCount")) $("characterCount").textContent = "0 / 1000";

        if ($("publishPostBtn")) {
            $("publishPostBtn").innerHTML =
                'Publish Post <i data-lucide="send"></i>';
        }

        if ($("postFormMessage")) {
            $("postFormMessage").textContent = "";
        }

        openModal("postModal");
        refreshIcons();
    }

    [
        "bannerCreateBtn",
        "sidebarCreateBtn",
        "openComposerBtn",
        "quickCreateBtn",
        "mobileCreateBtn"
    ].forEach(id => {
        $(id)?.addEventListener("click", openComposer);
    });

    $("postText")?.addEventListener("input", event => {
        if ($("characterCount")) {
            $("characterCount").textContent =
                `${event.target.value.length} / 1000`;
        }
    });

    $("quickPhotoBtn")?.addEventListener("click", () => {
        openComposer();
        $("postImage")?.click();
    });

    $("quickFeelingBtn")?.addEventListener("click", () => {
        openComposer();

        const feeling = prompt(
            "How are you feeling?",
            "Feeling happy 😊"
        );

        if (feeling && $("postText")) {
            $("postText").value = feeling;
            $("postText").dispatchEvent(new Event("input"));
        }
    });

    // Image compression
    function compressImage(file) {
        return new Promise((resolve, reject) => {
            if (!file || !file.type.startsWith("image/")) {
                reject(new Error("Please select a valid image."));
                return;
            }

            if (file.size > 8 * 1024 * 1024) {
                reject(new Error("Image must be smaller than 8 MB."));
                return;
            }

            const reader = new FileReader();

            reader.onload = event => {
                const image = new Image();

                image.onload = () => {
                    const canvas = document.createElement("canvas");

                    const maxSize = 1100;
                    const scale = Math.min(
                        1,
                        maxSize / Math.max(image.width, image.height)
                    );

                    canvas.width = Math.round(image.width * scale);
                    canvas.height = Math.round(image.height * scale);

                    const context = canvas.getContext("2d");

                    context.drawImage(
                        image,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );

                    resolve(
                        canvas.toDataURL("image/jpeg", 0.78)
                    );
                };

                image.onerror = () => reject(
                    new Error("Unable to read this image.")
                );

                image.src = event.target.result;
            };

            reader.onerror = () => reject(
                new Error("Image upload failed.")
            );

            reader.readAsDataURL(file);
        });
    }

    $("postImage")?.addEventListener("change", async event => {
        const file = event.target.files[0];
        if (!file) return;

        try {
            state.selectedImage = await compressImage(file);

            const preview = $("imagePreview");
            preview.innerHTML = "";

            const image = createElement("img");
            image.src = state.selectedImage;
            image.alt = "Selected image preview";

            preview.appendChild(image);

            showToast("Image ready to publish!");
        } catch (error) {
            showToast(error.message, "error");
            event.target.value = "";
        }
    });

    $("removeImageBtn")?.addEventListener("click", () => {
        state.selectedImage = null;

        if ($("imagePreview")) {
            $("imagePreview").innerHTML = "";
        }

        if ($("postImage")) {
            $("postImage").value = "";
        }

        showToast("Image removed.");
    });

    $("postForm")?.addEventListener("submit", event => {
        event.preventDefault();

        const text = $("postText").value.trim();

        if (!text && !state.selectedImage && !state.editingPost) {
            showToast("Add some text or an image first.", "error");
            return;
        }

        if (state.editingPost) {
            const post = state.posts.find(
                item => item.id === state.editingPost
            );

            if (post) {
                post.text = text;
                post.image = state.selectedImage || post.image;
                post.updatedAt = Date.now();

                showToast("Your post has been updated!");
            }
        } else {
            const newPost = {
                id: Date.now().toString(),
                username: CURRENT_USER.username,
                name: state.profile.name,
                avatar: state.profile.avatar,
                verified: false,
                text,
                image: state.selectedImage || "",
                likes: 0,
                liked: false,
                comments: [],
                shares: 0,
                createdAt: Date.now()
            };

            state.posts.unshift(newPost);

            addNotification("Your new post was published.", "send");

            showToast("Your post is live!");
        }

        saveStorage(STORAGE.posts, state.posts);

        state.feedMode = "home";
        state.filter = "latest";
        state.visiblePosts = 10;
        state.editingPost = null;
        state.selectedImage = null;

        if ($("feedFilter")) $("feedFilter").value = "latest";

        renderPosts();
        closeModal("postModal");
    });

    // ================================================
    // 12. EDIT AND DELETE POSTS
    // ================================================

    function showPostMenu(post) {
        if (post.username !== CURRENT_USER.username) {
            const action = confirm(
                "Would you like to report this post?"
            );

            if (action) {
                addNotification("Your report has been recorded locally.", "flag");
                showToast("Report recorded.");
            }

            return;
        }

        const choice = prompt(
            "Choose an action:\n1. Edit Post\n2. Delete Post\n\nEnter 1 or 2:"
        );

        if (choice === "1") {
            editPost(post);
        } else if (choice === "2") {
            deletePost(post.id);
        }
    }

    function editPost(post) {
        state.editingPost = post.id;
        state.selectedImage = post.image || null;

        $("postText").value = post.text;

        if ($("characterCount")) {
            $("characterCount").textContent =
                `${post.text.length} / 1000`;
        }

        if ($("imagePreview")) {
            $("imagePreview").innerHTML = "";

            if (post.image) {
                const image = createElement("img");
                image.src = post.image;
                image.alt = "Current post image";
                $("imagePreview").appendChild(image);
            }
        }

        if ($("publishPostBtn")) {
            $("publishPostBtn").textContent = "Save Changes";
        }

        openModal("postModal");
    }

    function deletePost(postId) {
        if (!confirm("Are you sure you want to delete this post?")) {
            return;
        }

        state.posts = state.posts.filter(
            post => post.id !== postId
        );

        state.bookmarks = state.bookmarks.filter(
            id => id !== postId
        );

        saveStorage(STORAGE.posts, state.posts);
        saveStorage(STORAGE.bookmarks, state.bookmarks);

        renderPosts();
        showToast("Post deleted successfully.");
    }

    // ================================================
    // 13. COMMENTS SYSTEM
    // ================================================

    function openComments(postId) {
        state.activeCommentPost = postId;

        renderComments();
        openModal("commentsModal");
    }

    function renderComments() {
        const container = $("commentsList");
        if (!container) return;

        container.innerHTML = "";

        const post = state.posts.find(
            item => item.id === state.activeCommentPost
        );

        if (!post) return;

        if (post.comments.length === 0) {
            container.appendChild(
                createElement(
                    "div",
                    "empty-state",
                    "No comments yet. Start the conversation!"
                )
            );
        }

        post.comments.forEach(comment => {
            const item = createElement("div", "comment-item");

            const avatar = createElement("img");
            avatar.src = comment.avatar || CURRENT_USER.defaultAvatar;
            avatar.alt = comment.name;

            const bubble = createElement("div", "comment-bubble");

            const name = createElement("strong", "", comment.name);
            const message = createElement("p", "", comment.text);
            const time = createElement(
                "small",
                "",
                formatTime(comment.date)
            );

            bubble.append(name, message, time);
            item.append(avatar, bubble);

            if (comment.username === CURRENT_USER.username) {
                const deleteButton = createElement(
                    "button",
                    "small-icon-btn"
                );

                deleteButton.appendChild(createIcon("trash-2"));

                deleteButton.addEventListener("click", () => {
                    post.comments = post.comments.filter(
                        item => item.id !== comment.id
                    );

                    saveStorage(STORAGE.posts, state.posts);

                    renderComments();
                    renderPosts();

                    showToast("Comment deleted.");
                });

                item.appendChild(deleteButton);
            }

            container.appendChild(item);
        });

        refreshIcons();
    }

    $("commentForm")?.addEventListener("submit", event => {
        event.preventDefault();

        const text = $("commentInput").value.trim();

        if (!text) return;

        const post = state.posts.find(
            item => item.id === state.activeCommentPost
        );

        if (!post) return;

        post.comments.push({
            id: Date.now().toString(),
            username: CURRENT_USER.username,
            name: state.profile.name,
            avatar: state.profile.avatar,
            text,
            date: Date.now()
        });

        saveStorage(STORAGE.posts, state.posts);

        $("commentInput").value = "";

        renderComments();
        renderPosts();

        if (post.username !== CURRENT_USER.username) {
            addNotification(
                `${state.profile.name} commented on your post.`,
                "message-circle"
            );
        }

        showToast("Comment added!");
    });

    // ================================================
    // 14. SHARE POSTS
    // ================================================

    async function sharePost(post) {
        const shareText = `${post.name}: ${post.text}`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: "VibeConnect",
                    text: shareText,
                    url: window.location.href
                });

                post.shares++;
                saveStorage(STORAGE.posts, state.posts);
                renderPosts();

            } catch (error) {
                if (error.name !== "AbortError") {
                    showToast("Unable to share this post.", "error");
                }
            }
        } else {
            try {
                await navigator.clipboard.writeText(
                    shareText + "\n" + window.location.href
                );

                post.shares++;
                saveStorage(STORAGE.posts, state.posts);
                renderPosts();

                showToast("Post copied to clipboard!");
            } catch {
                showToast("Sharing is unavailable in this browser.", "error");
            }
        }
    }

    // ================================================
    // 15. SEARCH SYSTEM
    // ================================================

    $("globalSearch")?.addEventListener("input", event => {
        state.search = event.target.value.trim();
        state.feedMode = "home";
        state.visiblePosts = 10;

        renderPosts();
    });

    // ================================================
    // 16. FEED FILTERS
    // ================================================

    $("feedFilter")?.addEventListener("change", event => {
        state.filter = event.target.value;
        state.feedMode = "home";

        renderPosts();
    });

    $("loadMoreBtn")?.addEventListener("click", () => {
        state.visiblePosts += 10;
        renderPosts();
    });

    // ================================================
    // 17. FOLLOW SYSTEM
    // ================================================

    function updateFollowButtons() {
        document.querySelectorAll(".follow-btn").forEach(button => {
            const username = button.dataset.user;
            const isFollowing = state.following.includes(username);

            button.textContent = isFollowing ? "Following" : "Follow";
            button.classList.toggle("following", isFollowing);
        });
    }

    $("suggestedUsers")?.addEventListener("click", event => {
        const button = event.target.closest(".follow-btn");
        if (!button) return;

        const username = button.dataset.user;

        if (state.following.includes(username)) {
            state.following = state.following.filter(
                user => user !== username
            );

            showToast("You unfollowed this user.");
        } else {
            state.following.push(username);

            addNotification(
                `You started following @${username}.`,
                "user-plus"
            );

            showToast("You're now following this user!");
        }

        saveStorage(STORAGE.following, state.following);
        updateFollowButtons();
    });

    // ================================================
    // 18. PROFILE EDITING
    // ================================================

    $("editProfileBtn")?.addEventListener("click", () => {
        updateProfileDisplay();
        openModal("profileModal");
    });

    $("profileSettingsBtn")?.addEventListener("click", () => {
        updateProfileDisplay();
        openModal("profileModal");
    });

    $("topProfileBtn")?.addEventListener("click", () => {
        navigateTo("profile");
    });

    $("profileForm")?.addEventListener("submit", event => {
        event.preventDefault();

        const name = $("profileName").value.trim();
        const bio = $("profileBio").value.trim();
        const avatar = $("profileAvatar").value.trim();

        if (!name) {
            showToast("Please enter a display name.", "error");
            return;
        }

        if (avatar) {
            try {
                const url = new URL(avatar);

                if (!["https:", "http:"].includes(url.protocol)) {
                    throw new Error("Invalid URL");
                }
            } catch {
                showToast("Please enter a valid image URL.", "error");
                return;
            }
        }

        state.profile = {
            ...state.profile,
            name,
            bio,
            avatar: avatar || state.profile.avatar
        };

        state.posts.forEach(post => {
            if (post.username === CURRENT_USER.username) {
                post.name = name;
                post.avatar = state.profile.avatar;
            }
        });

        saveStorage(STORAGE.profile, state.profile);
        saveStorage(STORAGE.posts, state.posts);

        updateProfileDisplay();
        renderPosts();

        closeModal("profileModal");

        showToast("Profile updated successfully!");
    });

    // ================================================
    // 19. STORIES
    // ================================================

    function renderStories() {
        const container = $("storiesList");
        if (!container) return;

        state.stories.forEach(story => {
            const card = createElement("button", "story-card");

            const avatar = createElement("div", "story-avatar");
            const image = createElement("img");

            image.src = story.image;
            image.alt = story.name;

            avatar.appendChild(image);

            const name = createElement("span", "", story.name);

            card.append(avatar, name);

            card.addEventListener("click", () => {
                showToast("Story preview: " + story.text);
            });

            container.appendChild(card);
        });
    }

    $("addStoryBtn")?.addEventListener("click", () => {
        const storyText = prompt(
            "Write a short story update:"
        );

        if (!storyText || !storyText.trim()) return;

        state.stories.unshift({
            name: state.profile.name,
            text: storyText.trim(),
            image: state.profile.avatar,
            createdAt: Date.now()
        });

        saveStorage(STORAGE.stories, state.stories);

        renderStories();

        showToast("Your story has been added!");
    });

    $("viewStoriesBtn")?.addEventListener("click", () => {
        showToast("Select a story to view its update.");
    });

    // ================================================
    // 20. TRENDING TOPICS
    // ================================================

    $("trendingTopics")?.addEventListener("click", event => {
        const topic = event.target.closest(".trending-topic");

        if (!topic) return;

        const search = topic.dataset.topic;

        state.search = search;
        state.feedMode = "home";
        state.visiblePosts = 10;

        if ($("globalSearch")) {
            $("globalSearch").value = search;
        }

        navigateTo("explore");

        renderPosts();
    });

    $("exploreTrendingBtn")?.addEventListener("click", () => {
        navigateTo("explore");
    });

    // ================================================
    // 21. NAVIGATION SYSTEM
    // ================================================

    function navigateTo(page) {
        state.search = "";

        if ($("globalSearch")) {
            $("globalSearch").value = "";
        }

        const titles = {
            home: "Home Feed",
            explore: "Explore",
            bookmarks: "Bookmarks",
            notifications: "Notifications",
            profile: "My Profile",
            following: "Following",
            settings: "Settings"
        };

        if ($("pageTitle")) {
            $("pageTitle").textContent = titles[page] || "Home Feed";
        }

        state.feedMode = page === "bookmarks"
            ? "bookmarks"
            : page === "profile"
                ? "profile"
                : page === "following"
                    ? "following"
                    : "home";

        state.filter = "latest";
        state.visiblePosts = 10;

        if ($("feedFilter")) {
            $("feedFilter").value = "latest";
        }

        document.querySelectorAll(".nav-link, .mobile-nav-link").forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.page === page
            );
        });

        renderPosts();

        if (page === "notifications") {
            openNotifications();
        }

        if (page === "settings") {
            showToast("Use the theme button to customize your appearance.");
        }

        if ($("sidebar")) {
            $("sidebar").classList.remove("open");
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    document.querySelectorAll("[data-page]").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();

            navigateTo(link.dataset.page);
        });
    });

    $("viewPeopleBtn")?.addEventListener("click", () => {
        navigateTo("following");
    });

    // ================================================
    // 22. DARK MODE
    // ================================================

    function applyTheme(theme) {
        document.body.classList.toggle(
            "dark-mode",
            theme === "dark"
        );

        saveStorage(STORAGE.theme, theme);

        const button = $("themeToggle");

        if (button) {
            button.innerHTML = "";

            button.appendChild(
                createIcon(theme === "dark" ? "sun" : "moon")
            );
        }

        refreshIcons();
    }

    const savedTheme = readStorage(STORAGE.theme, "light");

    applyTheme(savedTheme);

    $("themeToggle")?.addEventListener("click", () => {
        const isDark = document.body.classList.contains("dark-mode");

        applyTheme(isDark ? "light" : "dark");

        showToast(
            isDark ? "Light mode enabled." : "Dark mode enabled."
        );
    });

    // ================================================
    // 23. MOBILE SIDEBAR
    // ================================================

    $("menuToggle")?.addEventListener("click", () => {
        $("sidebar")?.classList.toggle("open");
    });

    document.addEventListener("click", event => {
        const sidebar = $("sidebar");
        const menu = $("menuToggle");

        if (
            sidebar &&
            sidebar.classList.contains("open") &&
            !sidebar.contains(event.target) &&
            !menu?.contains(event.target)
        ) {
            sidebar.classList.remove("open");
        }
    });

    // ================================================
    // 24. KEYBOARD ACCESSIBILITY
    // ================================================

    document.querySelectorAll(".post-placeholder").forEach(button => {
        button.setAttribute("aria-label", "Create a new post");
    });

    // ================================================
    // 25. INITIALIZE APPLICATION
    // ================================================

    function initializeApp() {

        updateProfileDisplay();

        renderPosts();

        renderNotifications();

        renderStories();

        updateFollowButtons();

        refreshIcons();

        console.log("VibeConnect initialized successfully!");
    }

    initializeApp();

});
