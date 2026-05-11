import AppPage from '../components/AppPage';

export default function Home() {
    return (
        <AppPage
            eyebrow="Dashboard"
            title="Welcome to your JobMatch workspace"
            description="Keep an eye on fresh opportunities, profile activity, and the conversations that matter most."
            cards={[
                {
                    label: 'Recommended jobs',
                    value: '24 matches',
                    copy: 'Roles aligned with your skills, location, and recent searches.',
                },
                {
                    label: 'Profile strength',
                    value: '86%',
                    copy: 'A few updates to your experience and portfolio can make it even stronger.',
                },
                {
                    label: 'Unread messages',
                    value: '7 chats',
                    copy: 'Recruiters and companies waiting for your reply are listed in Chat.',
                },
            ]}
        />
    );
}
