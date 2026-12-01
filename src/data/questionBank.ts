import { EXPRESS_INTERVIEW_QUESTIONS } from './interview/express';
import { JAVASCRIPT_INTERVIEW_QUESTIONS } from './interview/javascript';
import { JAVA_INTERVIEW_QUESTIONS } from './interview/java';
import { MONGODB_INTERVIEW_QUESTIONS } from './interview/mongodb';
import { MYSQL_INTERVIEW_QUESTIONS } from './interview/mysql';
import { NODEJS_INTERVIEW_QUESTIONS } from './interview/nodejs';
import { POSTGRESQL_INTERVIEW_QUESTIONS } from './interview/postgresql';
import { REACT_INTERVIEW_QUESTIONS } from './interview/react';
import { SPRING_INTERVIEW_QUESTIONS } from './interview/spring';
import { TYPESCRIPT_INTERVIEW_QUESTIONS } from './interview/typescript';
import { INTERVIEW_QUESTIONS } from './interviewQuestions';

export const BUILT_IN_QUESTIONS = [
  ...INTERVIEW_QUESTIONS,
  ...JAVA_INTERVIEW_QUESTIONS,
  ...SPRING_INTERVIEW_QUESTIONS,
  ...REACT_INTERVIEW_QUESTIONS,
  ...JAVASCRIPT_INTERVIEW_QUESTIONS,
  ...TYPESCRIPT_INTERVIEW_QUESTIONS,
  ...NODEJS_INTERVIEW_QUESTIONS,
  ...EXPRESS_INTERVIEW_QUESTIONS,
  ...MONGODB_INTERVIEW_QUESTIONS,
  ...MYSQL_INTERVIEW_QUESTIONS,
  ...POSTGRESQL_INTERVIEW_QUESTIONS,
];
