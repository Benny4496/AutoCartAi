create-jira-issues.sh

Usage

1. Install dependencies: `curl` and `jq`.
2. Export your Jira credentials as environment variables:

```bash
export JIRA_BASE_URL="https://bennymmathew09.atlassian.net"
export JIRA_EMAIL="bennymmathew09@gmail.com"
export JIRA_API_TOKEN="<your_api_token>"
```

3. Run script with Project Key and Project Name:

```bash
chmod +x create-jira-issues.sh
./create-jira-issues.sh APSC "AiPoweredShoppingCart"
```

Notes

- The script will create the project if it does not exist, then create Epics and Stories from `jira-import.csv`.
- The script uses `customfield_10011` for Epic Name which is the common field id; your Jira instance may use a different custom field id for Epic Name. If creation fails, check the field id in your Jira Cloud instance and update the script.
