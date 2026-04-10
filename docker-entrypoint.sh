#!/bin/sh
set -eu

load_env_file() {
  env_file="$1"

  if [ ! -f "$env_file" ]; then
    return 0
  fi

  while IFS= read -r raw_line || [ -n "$raw_line" ]; do
    line=$(printf '%s' "$raw_line" | tr -d '\r')

    case "$line" in
      ''|'#'*)
        continue
        ;;
    esac

    key=${line%%=*}
    value=${line#*=}

    case "$key" in
      [A-Za-z_][A-Za-z0-9_]*)
        ;;
      *)
        continue
        ;;
    esac

    eval "is_set=\${$key+x}"

    if [ -z "$is_set" ]; then
      export "$key=$value"
    fi
  done < "$env_file"
}

load_env_file /app/.env
load_env_file /app/.env.local

exec "$@"
