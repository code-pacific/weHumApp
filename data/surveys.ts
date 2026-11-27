export const amuSurvey = {
  id: '1',
  title: 'AMU Alumni Engagement Survey',
  description: 'Take this short survey to share your thoughts...',
  questions: [
    {
      id: 'q1',
      text: '1. What type of alumni activities would you be most interested in participating in?',
      type: 'single-choice',
      options: [
        'Networking & professional meetups',
        'Alumni reunions',
        'Career & mentorship sessions',
        'Workshops and learning sessions',
        'Volunteering initiatives'
      ]
    },
    {
      id: 'q2',
      text: '2. How often would you like to receive updates?',
      type: 'single-choice',
      options: ['Weekly', 'Monthly', 'Quarterly', 'Annually']
    }
  ]
};