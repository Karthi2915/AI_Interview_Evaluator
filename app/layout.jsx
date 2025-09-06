'use client';

import './globals.css';
import { ThemeProvider } from '@mui/material';
import JobProvider from './providers/JobProvider';
import QuestionProvider from './providers/QuestionProvider';
import UserDetailsProvider from './providers/UserDetailsProvider';
import FeedbackProvider from './providers/FeedbackProvider';
import { InterviewProvider } from './providers/InterviewProvider';
import theme from './theme';

export default function RootLayout({ children }) {
  return (
    <html lang='en'>
      <body suppressHydrationWarning={true}>
        <ThemeProvider theme={theme}>
          <UserDetailsProvider>
            <JobProvider>
              <FeedbackProvider>
                <QuestionProvider>
                  <InterviewProvider>
                    {children}
                  </InterviewProvider>
                </QuestionProvider>
              </FeedbackProvider>
            </JobProvider>
          </UserDetailsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}