// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import PT from "prop-types";
import { FormattedMessage } from "react-intl";
import { CONTACT_STATUS } from "../../constants/global";
import ChatTranscriptor from "./ChatTranscriptor";
import ChatComposer from "./ChatComposer";
import ChatActionBar from "./ChatActionBar";
import React, { Component } from "react";
import {Text} from "connect-core";
import styled from "styled-components";
import fortinetLogo from "../../assets/images/fortinet-chatbubble-logo.png";
import fortinetHeaderLogo from "../../assets/images/fortinet-chatheader-black.png";

import renderHTML from 'react-render-html';

const ChatWrapper = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #FFFFFF;

  &::before {
    content: "";
    position: absolute;
    top: 115px; /* height of header */
    bottom: 85px; /* height of composer area */
    left: 0;
    right: 0;
    background-image: url(${fortinetHeaderLogo});
    background-repeat: no-repeat;
    background-position: center center;
    background-size: 320px;
    opacity: 0.035;
    pointer-events: none;
    z-index: 10;
  }

  @media (max-width:640px) {
    position: absolute;
    top: 0;
    bottom: 0;
    right: 0;
    left: 0;
  }
`;

const ParentHeaderWrapper = styled.div`
  margin: 0;
  padding: 0;
  order: 1;
  height: var(--ac-widget-global-headerheight, min(115px, 21.2%));
  @media (max-width: 640px) {
    position: absolute;
    left: 0;
    top: 0;
    right: 0;
  }
`;

const ChatComposerWrapper = styled.div`
  order: 2;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  @media (max-width:640px) {
    position: absolute;
    left: 0;
    bottom: 85px;
    right: 0;
    top: ${props => props.parentHeaderWrapperHeight}px;
    min-height: auto;
  }
`;

const HeaderWrapper = styled.div`
  background: #f70505;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  color: #FFFFFF;
  border-radius: 0;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(180,0,0,0.18);
  box-sizing: border-box;
  width: 100%;
`;

const HeaderContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  gap: 4px;
`;

const HeaderActionWrapper = styled.div`
  display: flex;
  gap: 10px;
  z-index: 10;
`;

const DownloadButton = styled.button`
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: white;
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 11px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    border-color: rgba(255, 255, 255, 0.6);
  }

  &:active {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const LogoBanner = styled.img`
  max-height: var(--ac-widget-logo-max-height, 61px);
  max-width: var(--ac-widget-logo-max-width, 99%);
`;
const WelcomeText  = styled(Text)`
  margin: 0;
  padding: 0;
`


const defaultHeaderConfig =  {
  isHTML: false,
  render: (config, onDownloadTranscript) => {
    return (
      <HeaderWrapper>
        <HeaderContent>
          <img src={fortinetHeaderLogo} alt="Fortinet Logo" style={{ height: '42px', marginBottom: '6px', objectFit: 'contain' }} />
          <WelcomeText type={'h2'}>
            <FormattedMessage
              id="header.headerText"
              defaultMessage= "Fortinet Chat Support"
            />
          </WelcomeText>
        </HeaderContent>
        {!!onDownloadTranscript && (
          <HeaderActionWrapper>
            <DownloadButton onClick={onDownloadTranscript} title="Download Chat Transcript">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Transcript</span>
            </DownloadButton>
          </HeaderActionWrapper>
        )}
      </HeaderWrapper>
    )
  }
};

Header.defaultProps = {
  headerConfig: {},
  logoConfig: {}
}

function Header({ headerConfig, logoConfig, onDownloadTranscript }){

  const config = Object.assign({}, defaultHeaderConfig, headerConfig, logoConfig);

  if(config.isHTML){
    return renderHTML(config.render());
  }else{
    return config.render(config, onDownloadTranscript);
  }
}

const textInputRef = React.createRef();
const HEADER_HEIGHT = 115;

export default class Chat extends Component {
  constructor(props) {
    super(props);

    this.state = {
      transcript: [],
      typingParticipants: [],
      contactStatus: CONTACT_STATUS.DISCONNECTED,
      parentHeaderWrapperHeight: HEADER_HEIGHT,
    };
    this.parentHeaderRef = React.createRef();
    this.updateTranscript = transcript => this.setState({transcript: [...transcript]});
    this.updateTypingParticipants = typingParticipants => this.setState({typingParticipants});
    this.updateContactStatus = contactStatus => this.setState({contactStatus});
    if(window.connect && window.connect.LogManager) {
      this.logger = window.connect.LogManager.getLogger({ prefix: "ChatInterface-Chat" });
    }
  }

  static propTypes = {
    chatSession: PT.object.isRequired,
    composerConfig: PT.object,
    onEnded: PT.func,
  };

  static defaultProps = {
    onEnded: () => {},
  };

  resetChatHeight() {
    this.setState({
      parentHeaderWrapperHeight: this.parentHeaderRef && this.parentHeaderRef.current ? this.parentHeaderRef.current.clientHeight : HEADER_HEIGHT,
    });
  }

  componentDidMount() {
    this.init(this.props.chatSession);
    this.resetChatHeight();
    if (typeof this.props.changeLanguage === "function") {
      this.props.changeLanguage(this.props.language);
    }
    this.logger && this.logger.info("Component mounted.")
  }

  componentDidUpdate(prevProps) {
    if (prevProps.chatSession !== this.props.chatSession) {
      this.cleanUp(prevProps.chatSession);
      this.init(this.props.chatSession);
    }
    if (prevProps.language !== this.props.language &&
        typeof this.props.changeLanguage === "function") {
      this.props.changeLanguage(this.props.language);
    }
  }

  componentWillUnmount() {
    this.cleanUp(this.props.chatSession);
  }

  init(chatSession) {
    this.setState({contactStatus: chatSession.contactStatus});
    chatSession.on('transcript-changed', this.updateTranscript);
    chatSession.on('typing-participants-changed', this.updateTypingParticipants);
    chatSession.on('contact-status-changed', this.updateContactStatus);
  }

  cleanUp(chatSession) {
    chatSession.off('transcript-changed', this.updateTranscript);
    chatSession.off('typing-participants-changed', this.updateTypingParticipants);
    chatSession.off('contact-status-changed', this.updateContactStatus);
  }

  endChat() {
    this.props.chatSession.endChat();
  }

  closeChat() {
    if (this.state.contactStatus === CONTACT_STATUS.CONNECTED ||
        this.state.contactStatus === CONTACT_STATUS.CONNECTING) {
      this.props.chatSession.minimizeChat();
    } else {
      this.props.chatSession.closeChat();
      this.props.onEnded();
    }
  }

  downloadTranscript = () => {
    try {
      const transcript = this.state.transcript || [];
      const lines = [];
      lines.push("=== CHAT TRANSCRIPT ===");
      lines.push(`Date: ${new Date().toLocaleString()}`);
      lines.push("=======================\n");

      transcript.forEach(item => {
        if (item.type === "MESSAGE" || item.type === "ATTACHMENT") {
          let sender = item.displayName || "Unknown";
          const upperSender = sender.toUpperCase().trim();
          if (upperSender === "BOT" || upperSender === "SYSTEM_MESSAGE" || upperSender === "SYSTEM") {
            sender = "FortiBOT";
          } else if (item.transportDetails && item.transportDetails.direction === "Incoming") {
            const parts = sender.trim().split(/\s+/);
            sender = parts[0] || "Agent";
          }

          let timeStr = "";
          if (item.transportDetails && item.transportDetails.sentTime) {
            timeStr = ` [${new Date(item.transportDetails.sentTime * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]`;
          }

          let text = "";
          if (item.type === "ATTACHMENT") {
            const name = item.Attachments && item.Attachments[0] ? item.Attachments[0].AttachmentName : (item.content ? item.content.name : "attachment");
            text = `[Attachment: ${name}]`;
          } else {
            text = item.content.data;
          }

          lines.push(`${sender}${timeStr}: ${text}`);
        }
      });

      const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `chat_transcript_${Date.now()}.txt`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error("Failed to download transcript", e);
    }
  }

/*
  Note: For Mobile layout: divided into 3 sections
  1. Header - Positon: absolute; top: 0, left: 0, right: 0 - height is dynamic!
  2. MainContent - Position: absolute; top: {dynamicHeight}, left: 0, right: 0, bottom: {fixedFooterHeight: 85px}
  3. Footer - position: absolute; bottom: 0, right: 0, left: 0
  -- this prevents overlay from overflowing in mobile browser. 
*/
  render() {
    const {chatSession, headerConfig, transcriptConfig, composerConfig, footerConfig, logoConfig } = this.props;
    console.log('MESSAGES', this.state.transcript);

    return (
      <ChatWrapper data-testid="amazon-connect-chat-wrapper">
        {(this.state.contactStatus === CONTACT_STATUS.CONNECTED ||
          this.state.contactStatus === CONTACT_STATUS.CONNECTING || this.state.contactStatus === CONTACT_STATUS.ENDED) && 
          <ParentHeaderWrapper className="header" ref={this.parentHeaderRef}>
            <Header
              headerConfig={headerConfig}
              logoConfig={logoConfig}
              onDownloadTranscript={this.downloadTranscript}
            />
          </ParentHeaderWrapper>
        }
        <ChatComposerWrapper  parentHeaderWrapperHeight={this.state.parentHeaderWrapperHeight}>
          <ChatTranscriptor
            loadPreviousTranscript={() => chatSession.loadPreviousTranscript()}
            addMessage={(data) => chatSession.addOutgoingMessage(data)}
            downloadAttachment={(attachmentId) => chatSession.downloadAttachment(attachmentId)}
            transcript={this.state.transcript}
            typingParticipants={this.state.typingParticipants}
            contactStatus={this.state.contactStatus}
            contactId={chatSession.contactId}
            transcriptConfig={transcriptConfig}
            textInputRef={textInputRef}
            sendReadReceipt={(...inputParams) => chatSession.sendReadReceipt(...inputParams)}
          />
          <ChatComposer
            contactStatus={this.state.contactStatus}
            contactId={chatSession.contactId}
            addMessage={(contactId, data) => chatSession.addOutgoingMessage(data)}
            addAttachment={(contactId, attachment) => chatSession.addOutgoingAttachment(attachment)}
            onTyping={() => chatSession.sendTypingEvent()}
            composerConfig={composerConfig}
            textInputRef={textInputRef}
          />
        </ChatComposerWrapper>
        {<ChatActionBar
          onEndChat={() => this.endChat()}
          onClose ={() => this.closeChat()}
          contactStatus={this.state.contactStatus}
          footerConfig={footerConfig}
        />
        }
      </ChatWrapper>
    );
  }
}
