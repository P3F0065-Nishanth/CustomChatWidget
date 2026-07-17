// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import React, { useState, useLayoutEffect, useEffect, useRef, useMemo } from "react";
import { useIntl } from 'react-intl'
import styled from "styled-components";
import throttle from "lodash/throttle";
import PT from "prop-types";
import { CONTACT_STATUS, KEYBOARD_KEY_CONSTANTS } from "connect-constants";
import TextareaAutosize from "react-textarea-autosize";
import SendMessageButton from "./SendMessageButton";
import { RichTextEditor } from "../RichMessageComponents";

import { ATTACHMENT_ACCEPT_CONTENT_TYPES, ContentType } from "../datamodel/Model";

const ChatComposerWrapper = styled.div`
  margin: 0;
  padding: 0;
`;

const DefaultChatComposerWrapper = styled.div`
  position: relative;
  display: flex;
  background: ${(props) => props.theme.palette.white};
  padding: 10px 16px;
  border-top: 1px solid #EDEDED;
  box-sizing: border-box;
  width: 100%;
`;

const InputCard = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  background: #F8F9FA;
  border: 1.5px solid #E9EAEB;
  border-radius: 24px;
  padding: 2px 8px;
  transition: all 0.2s ease-in-out;
  position: relative;
  box-sizing: border-box;

  &:focus-within {
    border-color: #f70505;
    background: #FFFFFF;
    box-shadow: 0 0 0 3px rgba(247, 5, 5, 0.08);
  }
`;

const SendMessageButtonContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  flex-shrink: 0;
  z-index: 3;
`;

const PaperClipContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 4px;
  flex-shrink: 0;
  z-index: 3;

  button {
    background: transparent;
    border: none;
    padding: 0;
    margin: 0;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  label {
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    margin: 0;
    padding: 4px;
    border-radius: 50%;
    transition: background 0.2s;

    &:hover {
      background: rgba(247, 5, 5, 0.06);
    }
  }

  svg {
    stroke: #888888;
    transition: stroke 0.2s;
  }

  label:hover svg {
    stroke: #f70505;
  }

  input {
    display: none;
  }
`;

const IconButton = styled.button`
  background-color: transparent;
  border: none;
  position: relative;
  padding: 0;
  margin: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const AttachmentContainer = styled.div`
  display: flex;
  align-items: center;
  background-color: rgba(247, 5, 5, 0.06);
  border-radius: 12px;
  margin: 4px;
  padding: 4px 10px;
  max-width: 140px;
  border: 1px solid rgba(247, 5, 5, 0.12);
  flex-shrink: 0;

  & > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    gap: 6px;

    span {
      font-size: 11px;
      font-weight: 600;
      color: #f70505;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    button {
      background: transparent;
      border: none;
      padding: 0;
      margin: 0;
      cursor: pointer;
      display: flex;
      align-items: center;
      color: #f70505;
      opacity: 0.7;
      transition: opacity 0.2s;

      &:hover {
        opacity: 1;
      }
    }
  }
`;

const TextInput = styled(TextareaAutosize)`
  flex: 1;
  outline: none;
  user-select: text;
  word-break: break-word;
  font-family: inherit;
  padding: 8px 12px;
  max-height: 80px;
  line-height: 1.4;
  overflow: auto;
  min-height: 36px;
  z-index: 2;
  resize: none;
  font-size: 14px;
  border: none;
  background: transparent;
  color: #222222;

  &::placeholder {
    color: #888888;
  }

  &:focus::placeholder {
    color: transparent;
  }
`;

const PaperClipIcon = styled.div`
  display: flex;
  font-size: 0;

  svg {
    width: 20px;
    height: 20px;
  }
`;

const CloseIcon = styled.div`
  display: flex;
  font-size: 0;
  svg {
    width: 10px;
    height: 10px;
  }
`;

ChatComposer.propTypes = {
  addMessage: PT.func,
  addAttachment: PT.func,
  onTyping: PT.func,
  contactId: PT.string.isRequired,
  contactStatus: PT.string.isRequired,
  onTypingValidityTime: PT.number,
  composerConfig: PT.object,
};

ChatComposer.defaultProps = {
  onTypingValidityTime: 10 * 1000,
};

export default function ChatComposer({ addMessage, addAttachment, onTyping, contactId, contactStatus, onTypingValidityTime, textInputRef, composerConfig }) {
  let logger;
  let mobileJitter;
  if (window.connect && window.connect.LogManager) {
    logger = window.connect.LogManager.getLogger({
      prefix: "ChatInterface-ChatComposer",
    });
  }
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    logger && logger.info("Component mounted.");
  }, [logger]);

  useLayoutEffect(() => {
    if (!textInputRef || !textInputRef.current || !textInputRef.current.focus) {
      return;
    }
    textInputRef.current.focus();
  }, [attachment, textInputRef]);

  function hasSameContent(event) {
    return event.target.innerText === message;
  }

  function onInput(event) {
    if (!event.shiftKey && event.key === KEYBOARD_KEY_CONSTANTS.ENTER) {
      event.preventDefault();
      sendMessage();

      return false;
    } else {
      if (!hasSameContent(event)) {
        throttledOnTyping();
      }
      setMessage(event.target.value);
    }

    if (event.key === KEYBOARD_KEY_CONSTANTS.DELETE || event.key === KEYBOARD_KEY_CONSTANTS.BACKSPACE) {
      if (attachment && message === "") {
        event.preventDefault();
        clearFileInput();
        return;
      }
    }
  }

  /**
   * Fix for https://app.asana.com/0/1200039825797577/1202475657019640/f
   * Bug: In iOS browser when we focus on input elem, virtual keyboard pops up on top of the chat content and we can not scroll and view entire chat.
   * Fix: We create a temp input element at top of screen and set focus, then we set focus back to the actual input element.
   *      This forces the viewport scrollbar to recalculate scroll position initially to focus on top of the new viewport screen and then to the bottom which brings actual input element within the new viewport.
   *      Note: "new viewport" - refers to the small screen after virtual keyboard is displayed on iphone.
   */
  function onTextInputFocus() {
    if (!mobileJitter && isIphone()) {
      mobileJitter = true;
      const tempInputElem = document.createElement("input");
      const chatWidgetWrapper = document.querySelector('[data-testid="amazon-connect-chat-wrapper"] div');
      if (chatWidgetWrapper) {
        chatWidgetWrapper.appendChild(tempInputElem);
        tempInputElem.focus();
      }

      setTimeout(() => {
        textInputRef && textInputRef.current && textInputRef.current.focus();
        tempInputElem.remove();
        mobileJitter = false;
      }, 300);
    }
  }

  function isIphone() {
    const userAgent = window.navigator && window.navigator.userAgent;
    return userAgent && userAgent.search(/iPhone/i) !== -1;
  }

  /**
   * Cancel any pending (not flushed) typing events, send the message (and attachment if applicable), and clear input bar.
   */
  function sendMessage() {
    throttledOnTyping.cancel();
    sendTextMessage(message);
    setMessage("");

    if (attachment) {
      sendAttachment();
      clearFileInput();
    }
  }

  const throttledOnTyping = useMemo(
    () =>
      throttle(
        () => {
          onTyping().then(() => {
            console.log("On typing event");
          });
        },
        onTypingValidityTime,
        { trailing: false, leading: true }
      ),
    [onTyping, onTypingValidityTime, { trailing: false, leading: true }]
  );

  function sendTextMessage(text) {
    if (text.trim()) {
      addMessage(contactId, { text });
    }
  }

  function sendMarkdownMessage(markdownMessage) {
    throttledOnTyping.cancel();
    if (markdownMessage.trim()) {
      addMessage(contactId, {
        text: markdownMessage,
        type: ContentType.MESSAGE_CONTENT_TYPE.TEXT_MARKDOWN,
      });
    }
  }

  function onFileInput(e) {
    const file = e.target.files[0];
    setAttachment(file);
    logger && logger.info(`File added.`);
  }

  function clearFileInput() {
    setAttachment(null);
    fileInputRef.current.value = null;
    logger && logger.info(`File is removed.`);
  }

  function sendAttachment() {
    addAttachment(contactId, attachment);
  }

  function sendAttachmentGivenFile(file) {
    addAttachment(contactId, file);
  }

  const intl = useIntl();
  const ariaLabel = intl.formatMessage({
    id: "chatComposer.placeholder",
    defaultMessage: "Type a message"
  });
  const placeholder = attachment == null ? ariaLabel : "";

  const richMessagingComposer = (
    <RichTextEditor
      allowedFileContentTypes={ATTACHMENT_ACCEPT_CONTENT_TYPES}
      attachmentsEnabled={composerConfig && composerConfig.attachmentsEnabled}
      sendMessage={sendMarkdownMessage}
      sendAttachment={sendAttachmentGivenFile}
      placeholder={placeholder}
      onTyping={throttledOnTyping}
    ></RichTextEditor>
  );

  const defaultComposer = (
    <DefaultChatComposerWrapper>
      <InputCard>
        {composerConfig && composerConfig.attachmentsEnabled && (
          <PaperClipContainer
            tabIndex={0}
            data-testid="customer-chat-attachment-icon"
            onKeyDown={(e) => {
              // if space or enter is pressed
              if (e.key === KEYBOARD_KEY_CONSTANTS.SPACE || e.key === KEYBOARD_KEY_CONSTANTS.ENTER) {
                e.preventDefault();
                document.getElementById(`customer-chat-file-select-${contactId}`).click();
              }
            }}
          >
            <IconButton aria-label={"Attach a file"}>
              <label htmlFor={`customer-chat-file-select-${contactId}`}>
                <PaperClipIcon>
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
                  </svg>
                </PaperClipIcon>
                <input
                  ref={fileInputRef}
                  type="file"
                  id={`customer-chat-file-select-${contactId}`}
                  data-testid={`customer-chat-file-select`}
                  accept={ATTACHMENT_ACCEPT_CONTENT_TYPES.join(",")}
                  onChange={onFileInput}
                  aria-label={"Attach a file"}
                  tabIndex={-1}
                />
              </label>
            </IconButton>
          </PaperClipContainer>
        )}
        {attachment != null && (
          <AttachmentContainer>
            <div>
              <span>{attachment.name}</span>
              <IconButton onClick={clearFileInput} aria-label={"Remove attachment"}>
                <CloseIcon>
                  <svg viewBox="0 0 13 13" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
                    <path d="M13 1.3L11.7 0 6.5 5.2 1.3 0 0 1.3l5.2 5.2L0 11.7 1.3 13l5.2-5.2 5.2 5.2 1.3-1.3-5.2-5.2z" fillRule="evenodd" />
                  </svg>
                </CloseIcon>
              </IconButton>
            </div>
          </AttachmentContainer>
        )}
        <TextInput
          data-testid="customer-chat-text-input"
          ref={textInputRef}
          value={message}
          onInput={onInput}
          onKeyPress={onInput}
          onKeyDown={onInput}
          onFocus={onTextInputFocus}
          aria-label={ariaLabel}
          placeholder={placeholder}
          tabIndex="0"
          spellCheck="true"
        />
        <SendMessageButtonContainer>
          <SendMessageButton isActive={!!message || attachment} sendMessage={sendMessage.bind(this)} />
        </SendMessageButtonContainer>
      </InputCard>
    </DefaultChatComposerWrapper>
  );

  const endedComposer = (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '18px',
      background: '#F8F9FA',
      color: '#666666',
      fontSize: '13px',
      fontWeight: '600',
      borderTop: '1px solid #EDEDED',
      textAlign: 'center',
      width: '100%',
      boxSizing: 'border-box',
      letterSpacing: '0.5px'
    }}>
      This chat has ended.
    </div>
  );

  return (
    <ChatComposerWrapper className="composer">
      { contactStatus === CONTACT_STATUS.CONNECTED ? (
          composerConfig && composerConfig.richMessagingEnabled
              ? richMessagingComposer
              : defaultComposer
        ) : endedComposer
      }
    </ChatComposerWrapper>
  );
}
