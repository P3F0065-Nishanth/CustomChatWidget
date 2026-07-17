// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import React from "react";
import { FormattedMessage } from "react-intl";
import PT from "prop-types";
import styled from "styled-components";
import { ContentType } from "../../datamodel/Model";
import { AuthenticationMessage } from './AuthenticationMessage'
import { getCurrentChatSessionInstance } from "../../ChatSession";

const SystemMessageWrapper = styled.div`
  display: inline-block;
  font-size: 11px;
  font-weight: 500;
  color: #666666;
  background: #F1F2F3;
  padding: 4px 12px;
  border-radius: 12px;
  margin: 4px auto;
  text-align: center;
  max-width: 90%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
`;

function formatSystemMessageName(name) {
  if (!name) return "";
  const upperName = name.toUpperCase().trim();
  if (upperName === "SYSTEM_MESSAGE" || upperName === "BOT" || upperName === "SYSTEM") {
    return "FortiBOT";
  }
  
  try {
    const session = getCurrentChatSessionInstance();
    if (session && session.authenticatedParticipantDisplayName) {
      if (name.trim() === session.authenticatedParticipantDisplayName.trim()) {
        return name;
      }
    }
  } catch (e) {
    console.error("Error getting chat session in SystemMessage:", e);
  }
  
  const parts = name.trim().split(/\s+/);
  return parts[0] || "Agent";
}

export class SystemMessage extends React.PureComponent {
  static propTypes = {
    messageDetails: PT.object.isRequired,
    authenticationUrl: PT.string
  };

  static defaultProps = {};

  getMessageText = () => {
    console.log("SystemMessage getMessageText");
    console.log(this.props);
    const name = formatSystemMessageName(this.props.messageDetails.displayName);
    const type = this.props.messageDetails.content.type;
    const content = this.props.messageDetails.content;
    switch (type) {
      case ContentType.EVENT_CONTENT_TYPE.PARTICIPANT_JOINED:
        return <FormattedMessage
          id="transcriptor.joinedChat"
          defaultMessage="{name} has joined the chat"
          values={{
            name
          }}
      />;
      case ContentType.EVENT_CONTENT_TYPE.PARTICIPANT_LEFT:
        return <FormattedMessage
            id="transcriptor.leftChat"
            defaultMessage="{name} has left the chat"
            values={{
              name
            }}
        />;
      case ContentType.EVENT_CONTENT_TYPE.AUTHENTICATION_INITIATED:
        return <AuthenticationMessage link={this.props.messageDetails.authenticationUrl} content={content} ></AuthenticationMessage>
      case ContentType.EVENT_CONTENT_TYPE.AUTHENTICATION_EXPIRED:
      case ContentType.EVENT_CONTENT_TYPE.AUTHENTICATION_FAILED:
      case ContentType.EVENT_CONTENT_TYPE.AUTHENTICATION_SUCCESSFUL:
      case ContentType.EVENT_CONTENT_TYPE.AUTHENTICATION_TIMEOUT:
      case ContentType.EVENT_CONTENT_TYPE.AUTHENTICATION_CANCELLED:
        return <AuthenticationMessage content={content}></AuthenticationMessage>
      case ContentType.EVENT_CONTENT_TYPE.CHAT_ENDED:
        return <FormattedMessage
            id="transcriptor.endChat"
            defaultMessage="Chat has ended!"
        />;
      case ContentType.EVENT_CONTENT_TYPE.PARTICIPANT_IDLE:
        return <FormattedMessage
            id="transcriptor.idleChat"
            defaultMessage="{name} has become idle"
            values={{
              name
            }}
        />;
      case ContentType.EVENT_CONTENT_TYPE.PARTICIPANT_DISCONNECT:
        return <FormattedMessage
            id="transcriptor.disconnectChat"
            defaultMessage="{name} has been idle too long, disconnecting"
            values={{
              name
            }}
        />;
      case ContentType.EVENT_CONTENT_TYPE.PARTICIPANT_RETURNED:
        return <FormattedMessage
            id="transcriptor.returnedChat"
            defaultMessage="{name} has returned"
            values={{
              name
            }}
        />;

      default:
        return "";
    }
  };

  render() {
    const text = this.getMessageText();
    if (!text) return null;
    return (
      <SystemMessageWrapper>
        {text}
      </SystemMessageWrapper>
    );
  }
}