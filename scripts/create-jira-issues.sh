#!/usr/bin/env bash
set -euo pipefail

# Creates a Jira project (if not exists), epics and stories from the local jira-import.csv
# Requirements:
# - curl, jq
# - Environment variables set: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN
# Usage:
# export JIRA_BASE_URL="https://your-domain.atlassian.net"
# export JIRA_EMAIL="you@example.com"
# export JIRA_API_TOKEN="your_api_token"
# ./create-jira-issues.sh APSC "AiPoweredShoppingCart"

PROJECT_KEY="$1"
PROJECT_NAME="$2"
CSV_FILE="$(pwd)/jira-import.csv"

if [[ -z "${JIRA_BASE_URL:-}" || -z "${JIRA_EMAIL:-}" || -z "${JIRA_API_TOKEN:-}" ]]; then
  echo "Please set JIRA_BASE_URL, JIRA_EMAIL and JIRA_API_TOKEN environment variables." >&2
  exit 1
fi

AUTH="$(echo -n "${JIRA_EMAIL}:${JIRA_API_TOKEN}" | base64)"

# Check project exists
echo "Checking if project ${PROJECT_KEY} exists..."
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -u "${JIRA_EMAIL}:${JIRA_API_TOKEN}" "${JIRA_BASE_URL}/rest/api/3/project/${PROJECT_KEY}")
if [[ "$HTTP_STATUS" == "200" ]]; then
  echo "Project ${PROJECT_KEY} exists."
else
  echo "Project ${PROJECT_KEY} not found. Creating..."
  create_payload=$(jq -n --arg key "$PROJECT_KEY" --arg name "$PROJECT_NAME" '{key:$key,name:$name,projectTypeKey:"software",projectTemplateKey:"com.pyxis.greenhopper.jira:gh-scrum-template"}')
  res=$(curl -s -w "\n%{http_code}" -u "${JIRA_EMAIL}:${JIRA_API_TOKEN}" -X POST -H "Content-Type: application/json" --data "$create_payload" "${JIRA_BASE_URL}/rest/api/3/project")
  code=$(echo "$res" | tail -n1)
  body=$(echo "$res" | sed '$d')
  if [[ "$code" != "201" ]]; then
    echo "Failed to create project: HTTP $code" >&2
    echo "$body" >&2
    exit 1
  fi
  echo "Project created."
fi

# Read CSV and create epics then stories
# We'll parse CSV lines (skip header)

i=0
while IFS=, read -r IssueType ProjectKey Summary Description Labels EpicName EpicLink || [[ -n "$IssueType" ]]; do
  if [[ $i -eq 0 ]]; then
    i=1
    continue
  fi
  # Trim whitespace
  IssueType=$(echo "$IssueType" | xargs)
  ProjectKey=$(echo "$ProjectKey" | xargs)
  Summary=$(echo "$Summary" | xargs)
  Description=$(echo "$Description" | xargs)
  Labels=$(echo "$Labels" | xargs)
  EpicName=$(echo "$EpicName" | xargs)
  EpicLink=$(echo "$EpicLink" | xargs)

  if [[ "$ProjectKey" != "$PROJECT_KEY" ]]; then
    echo "Skipping line for project $ProjectKey"
    continue
  fi

  if [[ "$IssueType" == "Epic" ]]; then
    echo "Creating Epic: $Summary"
    payload=$(jq -n --arg proj "$ProjectKey" --arg summary "$Summary" --arg desc "$Description" --arg epicName "$Summary" '{fields: {project: {key: $proj}, summary: $summary, issuetype: {name: "Epic"}, description: $desc, "customfield_10011": $epicName}}')
    res=$(curl -s -u "${JIRA_EMAIL}:${JIRA_API_TOKEN}" -X POST -H "Content-Type: application/json" --data "$payload" "${JIRA_BASE_URL}/rest/api/3/issue")
    key=$(echo "$res" | jq -r .key)
    echo "Epic created: $key"
  fi

  if [[ "$IssueType" == "Story" ]]; then
    echo "Creating Story: $Summary"
    payload=$(jq -n --arg proj "$ProjectKey" --arg summary "$Summary" --arg desc "$Description" --arg labels "$Labels" '{fields: {project: {key: $proj}, summary: $summary, issuetype: {name: "Story"}, description: $desc, labels: ($labels | split(" "))}}')
    res=$(curl -s -u "${JIRA_EMAIL}:${JIRA_API_TOKEN}" -X POST -H "Content-Type: application/json" --data "$payload" "${JIRA_BASE_URL}/rest/api/3/issue")
    key=$(echo "$res" | jq -r .key)
    echo "Story created: $key"
  fi

done < <(tail -n +2 "$CSV_FILE")

echo "Done."
