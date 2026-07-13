import { IExecuteFunctions, INodeProperties } from 'n8n-workflow';

/**
 * Build the Apify Actor input from node parameters.
 * Only the real Actor inputs are sent; the Output / Fields parameters shape the
 * data we return, they are not part of the Actor input.
 */
export function buildActorInput(
	context: IExecuteFunctions,
	itemIndex: number,
	defaultInput: Record<string, any>,
): Record<string, any> {
	const input: Record<string, any> = { ...defaultInput };

	const keyword = (context.getNodeParameter('keyword', itemIndex, '') as string).trim();
	const location = (context.getNodeParameter('location', itemIndex, '') as string).trim();
	const country = (context.getNodeParameter('country', itemIndex, '') as string).trim();
	const company = (context.getNodeParameter('company', itemIndex, '') as string).trim();
	const jobType = context.getNodeParameter('jobType', itemIndex, '') as string;
	const experienceLevel = context.getNodeParameter('experienceLevel', itemIndex, '') as string;
	const timeRange = context.getNodeParameter('timeRange', itemIndex, '') as string;
	const remote = context.getNodeParameter('remote', itemIndex, false) as boolean;
	const jobUrls = (context.getNodeParameter('jobUrls', itemIndex, []) as string[]) ?? [];

	if (keyword) input.keyword = keyword;
	if (location) input.location = location;
	if (country) input.country = country;
	if (company) input.company = company;
	if (jobType) input.jobType = jobType;
	if (experienceLevel) input.experienceLevel = experienceLevel;
	if (timeRange) input.timeRange = timeRange;
	if (remote) input.remote = remote;

	const cleanedUrls = jobUrls.map((u) => (u ?? '').trim()).filter((u) => u.length > 0);
	if (cleanedUrls.length) input.jobUrls = cleanedUrls;

	// The node parameter is named maxResults; the Actor's real key is maxJobs.
	input.maxJobs = context.getNodeParameter('maxResults', itemIndex, 25);

	return input;
}

const resourceProperties: INodeProperties[] = [
	{
		displayName: 'Resource',
		name: 'resource',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'Job',
				value: 'job',
			},
		],
		default: 'job',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['job'],
			},
		},
		options: [
			{
				name: 'Search',
				value: 'search',
				action: 'Search jobs',
				description: 'Search public LinkedIn job listings and return one item per job',
			},
		],
		default: 'search',
	},
];

const actorProperties: INodeProperties[] = [
	{
		displayName: 'Keyword',
		name: 'keyword',
		type: 'string',
		default: '',
		placeholder: 'e.g. python developer',
		description: 'Job title or keyword to search for. Combine with Location and filters.',
		displayOptions: { show: { resource: ['job'], operation: ['search'] } },
	},
	{
		displayName: 'Location',
		name: 'location',
		type: 'string',
		default: '',
		placeholder: 'e.g. New York',
		description: 'Location to search within, for example a city or country',
		displayOptions: { show: { resource: ['job'], operation: ['search'] } },
	},
	{
		displayName: 'Country Code',
		name: 'country',
		type: 'string',
		default: '',
		placeholder: 'e.g. US',
		description: 'Two-letter country code to scope the search, for example US, GB, or DE',
		displayOptions: { show: { resource: ['job'], operation: ['search'] } },
	},
	{
		displayName: 'Company',
		name: 'company',
		type: 'string',
		default: '',
		placeholder: 'e.g. Stripe',
		description: 'Filter results to a specific company name',
		displayOptions: { show: { resource: ['job'], operation: ['search'] } },
	},
	{
		displayName: 'Job Type',
		name: 'jobType',
		type: 'options',
		options: [
			{ name: 'Any', value: '' },
			{ name: 'Contract', value: 'contract' },
			{ name: 'Full-Time', value: 'full-time' },
			{ name: 'Internship', value: 'internship' },
			{ name: 'Part-Time', value: 'part-time' },
			{ name: 'Temporary', value: 'temporary' },
			{ name: 'Volunteer', value: 'volunteer' },
		],
		default: '',
		description: 'Employment type filter',
		displayOptions: { show: { resource: ['job'], operation: ['search'] } },
	},
	{
		displayName: 'Experience Level',
		name: 'experienceLevel',
		type: 'options',
		options: [
			{ name: 'Any', value: '' },
			{ name: 'Associate', value: 'associate' },
			{ name: 'Director', value: 'director' },
			{ name: 'Entry Level', value: 'entry' },
			{ name: 'Executive', value: 'executive' },
			{ name: 'Internship', value: 'internship' },
			{ name: 'Mid-Senior Level', value: 'mid-senior' },
		],
		default: '',
		description: 'Seniority filter',
		displayOptions: { show: { resource: ['job'], operation: ['search'] } },
	},
	{
		displayName: 'Date Posted',
		name: 'timeRange',
		type: 'options',
		options: [
			{ name: 'Any Time', value: '' },
			{ name: 'Past 24 Hours', value: 'past-day' },
			{ name: 'Past Month', value: 'past-month' },
			{ name: 'Past Week', value: 'past-week' },
		],
		default: '',
		description: 'Only return jobs posted within this window',
		displayOptions: { show: { resource: ['job'], operation: ['search'] } },
	},
	{
		displayName: 'Remote Only',
		name: 'remote',
		type: 'boolean',
		default: false,
		description: 'Whether to return only remote jobs',
		displayOptions: { show: { resource: ['job'], operation: ['search'] } },
	},
	{
		displayName: 'Job URLs',
		name: 'jobUrls',
		type: 'string',
		typeOptions: { multipleValues: true, multipleValueButtonText: 'Add URL' },
		default: [],
		placeholder: 'https://www.linkedin.com/jobs/view/4286961888',
		description:
			'One or more specific LinkedIn job posting URLs to fetch directly. Each returns one item. Use instead of, or in addition to, the keyword search.',
		displayOptions: { show: { resource: ['job'], operation: ['search'] } },
	},
	{
		displayName: 'Max Jobs per Search',
		name: 'maxResults',
		type: 'number',
		default: 25,
		typeOptions: { minValue: 1, maxValue: 500 },
		description:
			'Maximum number of jobs to return for each keyword search. Bounds cost. Ignored for specific job URLs.',
		displayOptions: { show: { resource: ['job'], operation: ['search'] } },
	},
];

const outputProperties: INodeProperties[] = [
	{
		displayName: 'Output',
		name: 'output',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['job'], operation: ['search'] } },
		options: [
			{
				name: 'Raw',
				value: 'raw',
				description: 'Return every field the API produces for each job',
			},
			{
				name: 'Selected Fields',
				value: 'selected',
				description: 'Choose exactly which fields to return',
			},
			{
				name: 'Simplified',
				value: 'simplified',
				description: 'Return a compact set of the most useful job fields',
			},
		],
		default: 'simplified',
		description: 'How much data to return for each job',
	},
	{
		displayName: 'Fields to Include',
		name: 'fields',
		type: 'multiOptions',
		displayOptions: {
			show: { resource: ['job'], operation: ['search'], output: ['selected'] },
		},
		options: [
			{ name: 'Applicants', value: 'numApplicants' },
			{ name: 'Company', value: 'companyName' },
			{ name: 'Company Logo', value: 'companyLogo' },
			{ name: 'Company URL', value: 'companyUrl' },
			{ name: 'Country Code', value: 'countryCode' },
			{ name: 'Description', value: 'description' },
			{ name: 'Employment Type', value: 'employmentType' },
			{ name: 'Error Message', value: 'error_message' },
			{ name: 'Error Type', value: 'error_type' },
			{ name: 'Fetched At', value: 'fetched_at' },
			{ name: 'Industries', value: 'industries' },
			{ name: 'Job Function', value: 'jobFunction' },
			{ name: 'Job ID', value: 'jobId' },
			{ name: 'Job Poster', value: 'jobPoster' },
			{ name: 'Job URL', value: 'jobUrl' },
			{ name: 'Location', value: 'location' },
			{ name: 'Posted Date', value: 'postedDate' },
			{ name: 'Result Type', value: 'result_type' },
			{ name: 'Salary', value: 'salary' },
			{ name: 'Seniority Level', value: 'seniorityLevel' },
			{ name: 'Source', value: 'sourceUrl' },
			{ name: 'Summary', value: 'summary' },
			{ name: 'Title', value: 'title' },
		],
		default: ['title', 'companyName', 'location', 'salary', 'jobUrl'],
		description: 'Which fields to return when Output is set to Selected Fields',
	},
];

const authenticationProperties: INodeProperties[] = [
	{
		displayName: 'Authentication',
		name: 'authentication',
		type: 'options',
		options: [
			{
				name: 'API Key',
				value: 'apifyApi',
			},
			{
				name: 'OAuth2',
				value: 'apifyOAuth2Api',
			},
		],
		default: 'apifyApi',
		description: 'Choose which authentication method to use',
	},
];

export const properties: INodeProperties[] = [
	...resourceProperties,
	...actorProperties,
	...outputProperties,
	...authenticationProperties,
];
