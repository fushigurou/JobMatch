import AppPage from '../components/AppPage';

export default function Freelance() {
    return (
        <AppPage
            eyebrow="Freelance"
            title="Freelance opportunities in one place"
            description="Track short-term gigs, client briefs, and the projects that fit your availability and expertise."
            cards={[
                {
                    label: 'Open gigs',
                    value: '18 projects',
                    copy: 'Contracts across design, development, writing, and operations.',
                },
                {
                    label: 'Average budget',
                    value: '2.8k TND',
                    copy: 'Most projects currently posted sit in the mid-range freelance bracket.',
                },
                {
                    label: 'Fast reply clients',
                    value: '9 active',
                    copy: 'These clients have responded to talent within the last 24 hours.',
                },
            ]}
        />
    );
}
