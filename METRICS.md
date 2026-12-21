# Metrics

## North Star

Qualified completed reports per month: completed cost estimates with verified input and savings potential of at least $1,000 per month. This is closer to a meaningful Meterline sales opportunity than traffic or repeat visits. A cost optimizer is episodic, so the same founder might only return after a price change or a major workload shift.

Three input metrics drive the North Star. First, qualified landing visits from contextually relevant communities, tracked by UTM source. Second, workload start-to-completion conversion, with error rates and manual versus AI-assisted entry tracked separately. Third, the fraction of generated reports whose estimated monthly savings exceed the threshold. A fourth downstream outcome, report-to-booked-call conversion, validates commercial value but does not replace the product metric.

Instrument the funnel first using privacy-conscious server-side events: landing visit, workload started, intake requested and outcome, report created, share link copied, lead saved, and call requested. Use a random session identifier and aggregate workload counts, never full descriptions or emails in analytics. The database already stores report and lead timestamps in production, allowing initial aggregate conversion counts. Implement a lightweight event pipeline before paying for a full analytics suite.

If fewer than 30% of people starting the workload form generate a report after 100 starts, prioritise simplification and token-count guidance. If fewer than 3% of qualified reports request a call after 100 qualified reports, test whether the capacity message, credibility and qualification threshold match actual purchasing needs. Validate with interviews before changing the threshold. Track weekly cohorts by channel to identify useful distribution and distinguish high-volume curiosity from budget-owner demand.

