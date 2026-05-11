import AppPage from '../components/AppPage';

export default function Admin() {
    return (
        <AppPage
            eyebrow="Admin"
            title="Platform operations overview"
            description="A high-level view of moderation, approvals, and overall marketplace health for the team."
            cards={[
                {
                    label: 'Pending approvals',
                    value: '14 reviews',
                    copy: 'Profiles, jobs, and reports waiting for a final check from staff.',
                },
                {
                    label: 'Reported activity',
                    value: '3 alerts',
                    copy: 'Low volume today, with only a few items that need moderation attention.',
                },
                {
                    label: 'Daily signups',
                    value: '41 accounts',
                    copy: 'Steady account creation across job seekers and employers this week.',
                },
            ]}
        />
    );
}
