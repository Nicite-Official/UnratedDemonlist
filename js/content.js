
import { round, score } from './score.js';

/**
 * Unrated Demonlist data directory.
 */
const dir = '/data';

/**
 * Fetch the UDL level list.
 */
export async function fetchList() {
    try {
        const listResult = await fetch(`${dir}/_list.json`);

        if (!listResult.ok) {
            throw new Error('Failed to fetch level list.');
        }

        const list = await listResult.json();

        return await Promise.all(
            list.map(async (path, rank) => {
                try {
                    const levelResult = await fetch(`${dir}/${path}.json`);

                    if (!levelResult.ok) {
                        throw new Error('Failed to fetch level.');
                    }

                    const level = await levelResult.json();

                    return [
                        {
                            ...level,
                            path,
                            records: [...(level.records ?? [])].sort(
                                (a, b) => b.percent - a.percent
                            ),
                        },
                        null,
                    ];
                } catch {
                    console.error(
                        `UDL: Failed to load level #${rank + 1}: ${path}`
                    );

                    return [null, path];
                }
            })
        );
    } catch (error) {
        console.error('UDL: Failed to load demonlist.', error);
        return null;
    }
}

/**
 * Fetch UDL editors.
 */
export async function fetchEditors() {
    try {
        const result = await fetch(`${dir}/_editors.json`);

        if (!result.ok) {
            throw new Error('Failed to fetch editors.');
        }

        return await result.json();
    } catch (error) {
        console.error('UDL: Failed to load editors.', error);
        return null;
    }
}

/**
 * Generate the Unrated Demonlist leaderboard.
 */
export async function fetchLeaderboard() {
    const list = await fetchList();

    if (!list) {
        return [[], []];
    }

    const scoreMap = {};
    const errs = [];

    /**
     * Find an existing player name regardless of capitalization.
     */
    function getPlayer(name) {
        return Object.keys(scoreMap).find(
            user => user.toLowerCase() === name.toLowerCase()
        ) || name;
    }

    list.forEach(([level, err], rank) => {
        if (err) {
            errs.push(err);
            return;
        }

        // Verification
        const verifier = getPlayer(level.verifier);

        scoreMap[verifier] ??= {
            verified: [],
            completed: [],
            progressed: [],
        };

        scoreMap[verifier].verified.push({
            rank: rank + 1,
            level: level.name,
            score: score(rank + 1, 100, level.percentToQualify),
            link: level.verification,
        });

        // Records
        level.records.forEach(record => {
            const user = getPlayer(record.user);

            scoreMap[user] ??= {
                verified: [],
                completed: [],
                progressed: [],
            };

            const { completed, progressed } = scoreMap[user];

            if (record.percent === 100) {
                completed.push({
                    rank: rank + 1,
                    level: level.name,
                    score: score(
                        rank + 1,
                        100,
                        level.percentToQualify
                    ),
                    link: record.link,
                });

                return;
            }

            progressed.push({
                rank: rank + 1,
                level: level.name,
                percent: record.percent,
                score: score(
                    rank + 1,
                    record.percent,
                    level.percentToQualify
                ),
                link: record.link,
            });
        });
    });

    // Calculate total player scores.
    const result = Object.entries(scoreMap).map(([user, scores]) => {
        const { verified, completed, progressed } = scores;

        const total = [verified, completed, progressed]
            .flat()
            .reduce((previous, current) => previous + current.score, 0);

        return {
            user,
            total: round(total),
            ...scores,
        };
    });

    // Sort leaderboard by total score.
    result.sort((a, b) => b.total - a.total);

    return [result, errs];
}
