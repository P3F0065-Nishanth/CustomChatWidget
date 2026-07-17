import React from 'react';
import styled from 'styled-components';
import defaultTheme from '../../../theme/defaultTheme';
import { KEYBOARD_KEY_CONSTANTS } from "connect-constants";

const ACTIVE_COLOR = '#f70505';
const INACTIVE_COLOR = '#CCCCCC';

const SendButton = styled.div`
  cursor: ${props => props.isActive ? 'pointer' : 'default'};
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${props => props.isActive ? 'rgba(247, 5, 5, 0.08)' : 'transparent'};
  transition: all 0.2s ease;

  &>svg {
    stroke: ${props => props.isActive ? ACTIVE_COLOR : INACTIVE_COLOR};
    transition: stroke 0.2s;
  }

  &:hover {
    background: ${props => props.isActive ? 'rgba(247, 5, 5, 0.15)' : 'transparent'};
  }
`;

/**
 * Send message button for the Chat Composer.
 * 
 * @param {Object} props
 * @param {boolean} props.isActive
 * @param {Function} props.sendMessage
 */
function SendMessageButton({ isActive, sendMessage }) {
  return (
    <SendButton 
      isActive={isActive}
      onClick={sendMessage}
      data-testid="customer-chat-send-message-button"
      aria-label="Send Message"
      tabIndex={0}
      onKeyDown={(e) => {
        // if space or enter is pressed
        if (e.key === KEYBOARD_KEY_CONSTANTS.SPACE || e.key === KEYBOARD_KEY_CONSTANTS.ENTER) {
          sendMessage(e);
        }
      }}
      >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="22" y1="2" x2="11" y2="13"/>
        <polygon points="22 2 15 22 11 13 2 9 22 2"/>
      </svg>
    </SendButton>
  );
};

export default SendMessageButton;