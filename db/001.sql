CREATE TABLE IF NOT EXISTS guests (
 id uuid PRIMARY KEY,
 token_hash text UNIQUE NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL CHECK (expires_at > created_at)
);
CREATE INDEX IF NOT EXISTS guests_expiry ON guests(expires_at);
CREATE TABLE IF NOT EXISTS paths (
 id text PRIMARY KEY, title text NOT NULL, description text NOT NULL
);
CREATE TABLE IF NOT EXISTS modules (
 path_id text REFERENCES paths, position integer CHECK(position>=0), title text NOT NULL,
 PRIMARY KEY(path_id,position)
);
CREATE TABLE IF NOT EXISTS lessons (
 id text PRIMARY KEY, path_id text NOT NULL, module_position integer NOT NULL, position integer NOT NULL CHECK(position>=0),
 content jsonb NOT NULL, UNIQUE(path_id,position),
 FOREIGN KEY(path_id,module_position) REFERENCES modules
);
CREATE TABLE IF NOT EXISTS exercises (
 id text PRIMARY KEY, lesson_id text UNIQUE NOT NULL REFERENCES lessons
);
CREATE TABLE IF NOT EXISTS exercise_versions (
 exercise_id text REFERENCES exercises, version integer CHECK(version>0), starter text NOT NULL,
 validation_id text NOT NULL, PRIMARY KEY(exercise_id,version)
);
CREATE TABLE IF NOT EXISTS drafts (
 guest_id uuid REFERENCES guests ON DELETE CASCADE, exercise_id text, version integer NOT NULL,
 source text NOT NULL CHECK(char_length(source)<=8192), revision integer NOT NULL CHECK(revision>0),
 saved_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(guest_id,exercise_id),
 FOREIGN KEY(exercise_id,version) REFERENCES exercise_versions
);
CREATE TABLE IF NOT EXISTS attempts (
 guest_id uuid REFERENCES guests ON DELETE CASCADE, id uuid, exercise_id text, version integer NOT NULL,
 passed boolean NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(guest_id,id),
 FOREIGN KEY(exercise_id,version) REFERENCES exercise_versions
);
CREATE INDEX IF NOT EXISTS attempts_history ON attempts(guest_id,created_at DESC,id);
CREATE TABLE IF NOT EXISTS lesson_completions (
 guest_id uuid REFERENCES guests ON DELETE CASCADE, lesson_id text REFERENCES lessons,
 completed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(guest_id,lesson_id)
);
CREATE TABLE IF NOT EXISTS exercise_completions (
 guest_id uuid REFERENCES guests ON DELETE CASCADE, exercise_id text REFERENCES exercises,
 completed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(guest_id,exercise_id)
);
