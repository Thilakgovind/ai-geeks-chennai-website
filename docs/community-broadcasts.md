# Live broadcasts

The page defaults to offline and links to the official YouTube channel. Only set an organizer-approved public video ID in `AIG_BROADCAST_VIDEO_ID`. `AIG_BROADCAST_STATE=scheduled` announces a broadcast without an embed; `live` and `replay` show a click-to-load official player once a valid ID is present. These states are manually set by the organizer and do not use player state as a source of truth. Rebuild/restart after updating environment configuration as required by your host.

The legacy venue hall feed is independent and hidden unless `AIG_ENABLE_HALL_LIVE=true`; enable only when it is backed by confirmed live event data.
