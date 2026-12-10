# Community Projects

- `/projects`: public showcase. The submission form appears only while private review is configured.
- `/projects/review`: private queue. A leader must explicitly approve each submission.
- Existing `/team-portal` is a separate hackathon demo with no authority over this queue.

## Local setup
Use Node 22.13+ (Node 24 recommended) for the built-in SQLite driver. Development writes to `.data/projects/submissions.sqlite`, ignored by Git. To open submissions and enable leader review, set `AIG_PROJECT_LEADER_KEY` to a cryptographically random secret at least 32 characters long, store it in the leaders' password manager, and restart Next. Do not commit the key or share it in chat. A leader can then enter the key at `/projects/review`; the secure session expires after one hour. Changing the key invalidates older sessions.

## Production
Use HTTPS and a Node host with a durable writable volume. Set `AIG_PROJECT_DATA_DIR` to an absolute directory on that volume, and set the leader key through the deployment secret manager. New submissions require both writable storage and a leader key. Existing approved projects remain visible when intake is paused by removing the key. Do not run this SQLite configuration on ephemeral serverless storage or across hosts with independently mounted volumes; use a single shared deployment with durable storage, or migrate to a managed database and real leader SSO. Back up the volume. This does not use the repository's demo sign-in.

Before public launch, consider upstream bot controls for the public submission form. The queue has a pending cap, field validation, HTTPS-only external links, and duplicate-link filtering. No external link is fetched automatically. When reviewing, verify the builder's permission to publish and that the link matches the submission before approving.
