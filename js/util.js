
/**
 * Extract a YouTube video ID from a URL.
 */
export function getYoutubeIdFromUrl(url) {
    return url.match(
        /.*(?:youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=)([^#\&\?]*).*/
    )?.[1] ?? '';
}

/**
 * Generate a YouTube embed URL.
 */
export function embed(video) {
    return `https://www.youtube.com/embed/${getYoutubeIdFromUrl(video)}`;
}

/**
 * Format a number using the user's locale.
 */
export function localize(num) {
    return num.toLocaleString(undefined, {
        minimumFractionDigits: 3,
    });
}

/**
 * Get a YouTube thumbnail.
 */
export function getThumbnailFromId(id) {
    return `https://img.youtube.com/vi/${id}/mqdefault.jpg`;
}

/**
 * Randomly shuffle an array.
 */
export function shuffle(array) {
    let currentIndex = array.length;

    while (currentIndex !== 0) {
        const randomIndex = Math.floor(
            Math.random() * currentIndex
        );

        currentIndex--;

        [array[currentIndex], array[randomIndex]] = [
            array[randomIndex],
            array[currentIndex],
        ];
    }

    return array;
}
