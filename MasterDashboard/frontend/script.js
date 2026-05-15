document.addEventListener('DOMContentLoaded', () => {
    const navItems = document.querySelectorAll('.nav-item');
    const iframe = document.getElementById('project-frame');
    const headerTitle = document.getElementById('header-title');
    const loader = document.getElementById('loader');

    // Update time
    const timeEl = document.getElementById('sys-time');
    setInterval(() => {
        const now = new Date();
        timeEl.textContent = now.toISOString().split('T')[1].split('.')[0] + ' UTC';
    }, 1000);

    // Initial loader hide if already loaded
    iframe.addEventListener('load', () => {
        loader.classList.add('hidden');
    });

    // Handle Nav Clicks
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if(item.classList.contains('active')) return;

            // Remove active from all
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Add active to clicked
            item.classList.add('active');
            
            // Update Title
            headerTitle.textContent = item.getAttribute('data-title');
            
            // Show loader
            loader.classList.remove('hidden');
            
            // Change Iframe src with cache buster
            const targetUrl = new URL(item.getAttribute('data-target'));
            targetUrl.searchParams.set('t', new Date().getTime());
            iframe.src = targetUrl.toString();
        });
    });
});
