// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import * as React from "react";
import { FormattedMessage } from "react-intl";
import styled from "styled-components";
import PT from "prop-types";
import { Button } from "connect-core";
import { CONTACT_STATUS } from "connect-constants";

export const ACTION_BAR_HEIGHT = "85px";

const Actions = styled.div`
  background: var(--ac-widget-footer-backgroundcolor, ${props => props.theme.palette.dustyGray});
  height: var(--ac-widget-global-footerheight, ${ACTION_BAR_HEIGHT});
`;

const FooterWrapper = styled.div`
  order: 3;
  @media (max-width: 640px) {
    position: absolute;
    left: 0;
    bottom: 0;
    right: 0;
  }
`;

const ButtonWrapper = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: row;
  height: 100%;
  align-items: center;
  > button {
    min-width: 85px;
    margin: ${props => props.theme.spacing.mini};
    font-weight: bold;
  }
`;

const ActionButton = styled(Button)`
  margin: ${props => props.theme.spacing.small};
  width: ${props => (props.col ? 100 / props.col - 7 + "%" : "")};
  font-size: var(--ac-widget-footer-button-fontsize, inherit);
  
  /* Curved shape */
  border-radius: 24px !important;
  
  /* Light red theme styles */
  background: #FFEBEB !important;
  color: #f70505 !important;
  border: 1.5px solid #f70505 !important;
  font-weight: bold !important;
  transition: all 0.2s ease;
  
  &:hover {
    background: #ffd6d6 !important;
    color: #d60000 !important;
    border-color: #d60000 !important;
  }
  
  &:active {
    transform: scale(0.97);
  }
`;

function createMarkup(content) {
  return { __html: content };
}

export default class ChatActionBar extends React.Component {

  constructor() {
    super();
    if (window.connect && window.connect.LogManager) {
      this.logger = window.connect.LogManager.getLogger({ prefix: "ChatInterface-ChatActionBar" });
    }
  }

  static propTypes = {
    contactStatus: PT.string.isRequired,
    onEndChat: PT.func,
    onClose: PT.func,
    footerConfig: PT.object
  };

  static defaultProps = {
    onEndChat: () => { },
    onClose: () => { },
    footerConfig: {}
  };

  componentDidMount() {
    this.logger && this.logger.info("Component mounted.")
  }

  render() {
    const {
      contactStatus,
      onEndChat,
      onClose,
      footerConfig
    } = this.props;

    if (footerConfig.render) {
      const content = footerConfig.render(this.props);
      return footerConfig.isHTML ? <FooterWrapper dangerouslySetInnerHTML={createMarkup(content)} />
        : <FooterWrapper>{content}</FooterWrapper>
    }

    return (
      <FooterWrapper className="footer">
        <Actions>
          <ButtonWrapper>
            {(contactStatus === CONTACT_STATUS.CONNECTED ||
              contactStatus === CONTACT_STATUS.CONNECTING) && (
                <React.Fragment>
                  <ActionButton
                    col="2"
                    type="secondary"
                    onClick={onEndChat}
                  >
                    <span>
                      <FormattedMessage
                          id="Chat.EndChat"
                          defaultMessage="End chat"
                      />
                    </span>
                  </ActionButton>
                  <ActionButton
                    col="2"
                    type="secondary"
                    onClick={onClose}
                  >
                    <span>
                      <FormattedMessage
                          id="Chat.Close"
                          defaultMessage="Close chat"
                      />
                    </span>
                  </ActionButton>
                </React.Fragment>
              )}

            {(contactStatus === CONTACT_STATUS.ENDED ||
              contactStatus === CONTACT_STATUS.DISCONNECTED) && (
                <React.Fragment>
                  <ActionButton
                    col="1"
                    type="secondary"
                    onClick={onClose}
                  >
                    <span>
                      <FormattedMessage
                          id="Chat.Close"
                          defaultMessage="Close chat"
                      />
                    </span>
                  </ActionButton>
                </React.Fragment>
              )}
          </ButtonWrapper>
        </Actions>
      </FooterWrapper>
    );
  }
}
