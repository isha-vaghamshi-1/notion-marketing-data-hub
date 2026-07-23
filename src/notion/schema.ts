import type { CreateDatabaseParameters } from "@notionhq/client/build/src/api-endpoints.js";
import {
  checkboxProp,
  dataSourceOptions,
  dateProp,
  multiSelectProp,
  numberProp,
  relationProp,
  selectProp,
  titleProp,
  urlProp,
  richTextProp,
} from "./props.js";

export type DbKey =
  | "sites"
  | "content"
  | "campaigns"
  | "ga"
  | "gsc"
  | "mailchimp"
  | "semrush"
  | "youtube"
  | "linkedin"
  | "seekingAlpha"
  | "clarity"
  | "aiInsights"
  | "actionItems"
  | "syncStatus";

export const DB_TITLES: Record<DbKey, string> = {
  sites: "Sites",
  content: "Content Performance",
  campaigns: "Campaign Tracking",
  ga: "Google Analytics",
  gsc: "Google Search Console",
  mailchimp: "Mailchimp",
  semrush: "SemRush",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  seekingAlpha: "Seeking Alpha",
  clarity: "Microsoft Clarity",
  aiInsights: "AI Insights",
  actionItems: "Action Items",
  syncStatus: "Sync Status",
};

type Props = CreateDatabaseParameters["properties"];

/** Sites has no relation — created first */
export function sitesProperties(): Props {
  return {
    Name: titleProp(),
    Domain: urlProp(),
    Status: selectProp([
      { name: "Active", color: "green" },
      { name: "Planned", color: "gray" },
    ]),
    "Primary?": checkboxProp(),
  };
}

export function contentProperties(sitesDbId: string): Props {
  return {
    Title: titleProp(),
    URL: urlProp(),
    Site: relationProp(sitesDbId),
    Channel: multiSelectProp([
      { name: "Web" },
      { name: "LinkedIn" },
      { name: "YouTube" },
      { name: "SA" },
      { name: "Email" },
    ]),
    "Published Date": dateProp(),
    "Pageviews (30d)": numberProp(),
    "Sessions (30d)": numberProp(),
    "Conversions (30d)": numberProp(),
    "Avg Position": numberProp(),
    "Performance Flag": selectProp([
      { name: "Top", color: "green" },
      { name: "Average", color: "yellow" },
      { name: "Underperforming", color: "red" },
      { name: "Demo", color: "gray" },
    ]),
    "Last Synced": dateProp(),
  };
}

export function campaignProperties(sitesDbId: string): Props {
  return {
    Name: titleProp(),
    Site: relationProp(sitesDbId),
    Channel: selectProp([
      { name: "Email" },
      { name: "LinkedIn" },
      { name: "YouTube" },
      { name: "Paid" },
      { name: "Organic" },
    ]),
    UTM: richTextProp(),
    Spend: numberProp(),
    Conversions: numberProp(),
    "Data Source": selectProp([...dataSourceOptions]),
    "Last Synced": dateProp(),
  };
}

export function gaProperties(sitesDbId: string): Props {
  return {
    "Page / Screen": titleProp(),
    Site: relationProp(sitesDbId),
    Pageviews: numberProp(),
    Sessions: numberProp(),
    Users: numberProp(),
    "Bounce Rate": numberProp(),
    Conversions: numberProp(),
    "Signup Events": numberProp(),
    "Date Range": richTextProp(),
    "Data Source": selectProp([...dataSourceOptions]),
    "Last Synced": dateProp(),
  };
}

export function gscProperties(sitesDbId: string): Props {
  return {
    "Query or Page": titleProp(),
    Type: selectProp([
      { name: "Query", color: "blue" },
      { name: "Page", color: "purple" },
    ]),
    Site: relationProp(sitesDbId),
    Clicks: numberProp(),
    Impressions: numberProp(),
    "CTR (%)": numberProp(),
    Position: numberProp(),
    "Date Range": richTextProp(),
    "Data Source": selectProp([...dataSourceOptions]),
    "Last Synced": dateProp(),
  };
}

export function mailchimpProperties(sitesDbId: string): Props {
  return {
    Campaign: titleProp(),
    Site: relationProp(sitesDbId),
    Opens: numberProp(),
    Clicks: numberProp(),
    Unsubscribes: numberProp(),
    "List Growth": numberProp(),
    "Data Source": selectProp([...dataSourceOptions]),
    "Last Synced": dateProp(),
  };
}

export function semrushProperties(sitesDbId: string): Props {
  return {
    Keyword: titleProp(),
    Site: relationProp(sitesDbId),
    Volume: numberProp(),
    Difficulty: numberProp(),
    Position: numberProp(),
    Visibility: numberProp(),
    "Data Source": selectProp([...dataSourceOptions]),
    "Last Synced": dateProp(),
  };
}

export function youtubeProperties(sitesDbId: string): Props {
  return {
    "Video Title": titleProp(),
    Site: relationProp(sitesDbId),
    URL: urlProp(),
    Views: numberProp(),
    "Watch Time (hrs)": numberProp(),
    "CTR (%)": numberProp(),
    "Data Source": selectProp([...dataSourceOptions]),
    "Last Synced": dateProp(),
  };
}

export function linkedinProperties(sitesDbId: string): Props {
  return {
    "Post Title / Snippet": titleProp(),
    "Post URL": urlProp(),
    Site: relationProp(sitesDbId),
    Impressions: numberProp(),
    Reactions: numberProp(),
    Comments: numberProp(),
    Clicks: numberProp(),
    "CTR (%)": numberProp(),
    "Posted At": dateProp(),
    "Data Source": selectProp([...dataSourceOptions]),
    "Last Synced": dateProp(),
  };
}

export function seekingAlphaProperties(sitesDbId: string): Props {
  return {
    "Article Title": titleProp(),
    "Article URL": urlProp(),
    Site: relationProp(sitesDbId),
    "Views / Reads": numberProp(),
    Engagement: numberProp(),
    "Published At": dateProp(),
    "Data Source": selectProp([...dataSourceOptions]),
    "Last Synced": dateProp(),
  };
}

export function clarityProperties(sitesDbId: string): Props {
  return {
    Page: titleProp(),
    Site: relationProp(sitesDbId),
    URL: urlProp(),
    "Scroll Depth (%)": numberProp(),
    "Rage Clicks": numberProp(),
    "Heatmap Link": urlProp(),
    "Data Source": selectProp([...dataSourceOptions]),
    "Last Synced": dateProp(),
  };
}

export function aiInsightsProperties(sitesDbId: string): Props {
  return {
    Insight: titleProp(),
    Site: relationProp(sitesDbId),
    Type: selectProp([
      { name: "Top Content" },
      { name: "Underperforming" },
      { name: "CTA" },
      { name: "Topic Suggestion" },
      { name: "Executive Summary" },
      { name: "Other" },
    ]),
    Summary: richTextProp(),
    Status: selectProp([
      { name: "New", color: "blue" },
      { name: "Reviewed", color: "yellow" },
      { name: "Done", color: "green" },
    ]),
    "Generated At": dateProp(),
  };
}

export function actionItemsProperties(sitesDbId: string): Props {
  return {
    Action: titleProp(),
    Site: relationProp(sitesDbId),
    Priority: selectProp([
      { name: "High", color: "red" },
      { name: "Medium", color: "yellow" },
      { name: "Low", color: "gray" },
    ]),
    Owner: richTextProp(),
    "Due Date": dateProp(),
    Status: selectProp([
      { name: "Open", color: "blue" },
      { name: "In Progress", color: "yellow" },
      { name: "Done", color: "green" },
    ]),
  };
}

export function syncStatusProperties(): Props {
  return {
    Source: titleProp(),
    Status: selectProp([
      { name: "Live", color: "green" },
      { name: "Demo", color: "yellow" },
      { name: "Pending keys", color: "orange" },
      { name: "Error", color: "red" },
    ]),
    Cadence: richTextProp(),
    Blocker: richTextProp(),
    "Last Synced": dateProp(),
  };
}
