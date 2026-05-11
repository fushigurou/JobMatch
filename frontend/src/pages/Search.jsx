import AppPage from '../components/AppPage';

export default function Search() {
    return (
        <AppPage
            eyebrow="Search"
            title="Explore jobs, skills, and companies"
            description="Use the top search bar to jump quickly between opportunities, hiring teams, and talent signals."
            cards={[
                {
                    label: 'Saved filters',
                    value: '5 active',
                    copy: 'Remote, Tunis, junior frontend, product design, and marketing roles.',
                },
                {
                    label: 'Trending skill',
                    value: 'React + Symfony',
                    copy: 'A strong match for the tech stack already growing inside this project.',
                },
                {
                    label: 'Companies hiring',
                    value: '39 open teams',
                    copy: 'A mix of startups, agencies, and enterprise employers across Tunisia.',
                },
            ]}
        />
    );
}
