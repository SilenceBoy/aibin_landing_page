#!/usr/bin/env bash
set -euo pipefail

cd -P -- "$(dirname -- "$0")"
project_dir=$PWD
port=5173

listeners() {
  local result
  if result=$(lsof -nP -t -iTCP:"$port" -sTCP:LISTEN); then
    printf '%s\n' "$result" | sort -u
  elif [[ $? != 1 || -n $result ]]; then
    echo "无法查询端口 $port。" >&2
    return 1
  fi
}

# 先核对所有监听者，出现其他项目或归属不明时保留现场。
check_owner() {
  local pid=$1 cwd
  cwd=$(lsof -a -p "$pid" -d cwd -Fn | sed -n 's/^n//p') || cwd=''
  if [[ $cwd != "$project_dir" ]]; then
    printf '端口 %s 已占用，退出。PID=%s，工作目录=%s\n' "$port" "$pid" "${cwd:-未知}" >&2
    ps -p "$pid" -o comm= >&2 || true
    return 1
  fi
}

pids=$(listeners)
for pid in $pids; do
  check_owner "$pid"
done
for pid in $pids; do
  current=$(listeners)
  if grep -qx "$pid" <<< "$current"; then
    check_owner "$pid"
    echo "停止本项目监听进程 PID=$pid"
    kill -TERM "$pid"
  fi
done

for ((i=0; i<50; i++)); do
  current=$(listeners)
  [[ -z $current ]] && break
  sleep 0.1
done
if [[ -n $current ]]; then
  echo "端口 $port 仍被占用（PID=$current），退出。" >&2
  exit 1
fi

npm run build
exec npm run preview -- --port "$port" --strictPort
