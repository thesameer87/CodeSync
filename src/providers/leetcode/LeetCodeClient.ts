import { Logger } from '../../core/utils/Logger';
import { fetchWithTimeout } from '../../core/utils/fetchWithTimeout';

const CONTEXT = 'LeetCodeClient';

export interface GraphQLSubmissionResponse {
  runtime: number;
  runtimeDisplay: string;
  runtimePercentile: number;
  memory: number;
  memoryDisplay: string;
  memoryPercentile: number;
  code: string;
  timestamp: number;
  statusCode: number;
  lang: {
    name: string;
    verboseName: string;
  };
  question: {
    questionId: string;
    questionFrontendId?: string;
    title: string;
    titleSlug: string;
    content: string;
    difficulty: string;
    topicTags: {
      name: string;
      slug: string;
    }[];
  };
}

export class LeetCodeClient {
  static async fetchSubmissionDetails(submissionId: string): Promise<GraphQLSubmissionResponse> {
    Logger.info(CONTEXT, `Fetching submission details via GraphQL for ID: ${submissionId}`);
    
    const query = `
    query submissionDetails($submissionId: Int!) {
      submissionDetails(submissionId: $submissionId) {
        runtime
        runtimeDisplay
        runtimePercentile
        memory
        memoryDisplay
        memoryPercentile
        code
        timestamp
        statusCode
        lang {
          name
          verboseName
        }
        question {
          questionId
          questionFrontendId
          title
          titleSlug
          content
          difficulty
          topicTags {
            name
            slug
          }
        }
      }
    }
    `;

    const startTime = Date.now();
    Logger.info(CONTEXT, `[sub:${submissionId}] LEETCODE_REQUEST_STARTED`);

    const response = await fetchWithTimeout('https://leetcode.com/graphql/', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables: { submissionId: parseInt(submissionId, 10) },
        operationName: 'submissionDetails',
      }),
      timeout: 10000
    });

    Logger.info(CONTEXT, `[sub:${submissionId}] LEETCODE_REQUEST_COMPLETED elapsed=${Date.now() - startTime}ms`);

    if (!response.ok) {
      throw new Error(`Failed to fetch submission details: ${response.statusText}`);
    }

    const data = await response.json();
    if (data.errors && data.errors.length > 0) {
      throw new Error(`GraphQL Error: ${data.errors[0].message}`);
    }

    if (!data.data || !data.data.submissionDetails) {
      throw new Error('GraphQL Error: submissionDetails is null or missing in response');
    }

    return data.data.submissionDetails;
  }
}
