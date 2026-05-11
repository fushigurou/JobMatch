import AppPage from '../components/AppPage';

export default function Chat() {
    return (
        <AppPage
            eyebrow="Chat"
            title="Stay close to your hiring conversations"
            description="A clean place for recruiter follow-ups, interview updates, and client discussions."
            cards={[
                {
                    label: 'New recruiter thread',
                    value: 'Product Designer role',
                    copy: 'A hiring manager wants to continue the conversation this afternoon.',
                },
                {
                    label: 'Interview updates',
                    value: '2 pending',
                    copy: 'You have two conversations waiting on schedule confirmation.',
                },
                {
                    label: 'Response time',
                    value: '1.8 hours',
                    copy: 'Your recent average reply speed keeps conversations warm and active.',
                },
            ]}
        />
    );
}
