import React from 'react';
import { TWeekRates } from '../CurrentRate/CurrentRate';
import { StyledItem, StyledList } from './WeekRatesList.styled';
import { Box } from '../Box/Box';

type TProps = {
  weekRates: TWeekRates[];
};

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'Europe/Kyiv', day: '2-digit', month: '2-digit', year: '2-digit',
});

export const WeekRatesList = ({ weekRates }: TProps) => (
  <StyledList>
    {weekRates.map((rate, index) => (
      <StyledItem key={index}>
        <Box display={'flex'}>
          <span style={{ width: 100 }}>{dateFormatter.format(new Date(rate.createdAt))}</span>
          <span>{rate.euroRate}</span>
        </Box>
      </StyledItem>
    ))}
  </StyledList>
);
