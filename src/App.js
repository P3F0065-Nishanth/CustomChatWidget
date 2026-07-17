// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

import React from "react";
import { ThemeProvider } from "./theme";
import styled from "styled-components";

import ChatContainer from "./components/Chat/ChatContainer";

import defaultTheme from './theme/defaultTheme';

const Page = styled.div`
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  font-family: var(--ac-widget-global-typeface, ${props => props.theme.fonts.regular});
  border-collapse: collapse;
  box-sizing: border-box;

  *, *:before, *:after {
    box-sizing: inherit;
  }
`;


const AppProvider = props => {
  return (
    <ThemeProvider theme={Object.assign({}, defaultTheme, props.themeConfig)}>
      {props.children}
    </ThemeProvider>
  );
};

App.defaultProps = {
  baseCssClass: "connect-customer-interface"
};

function App({ baseCssClass, ...props }) {
  return (
    <AppProvider themeConfig={props.themeConfig || {}}>
      <Page className={baseCssClass}>
        <ChatContainer {...props}/>
      </Page>
    </AppProvider>
  );
}

export default App;
