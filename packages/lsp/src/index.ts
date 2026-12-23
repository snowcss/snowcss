#!/usr/bin/env node

import { TextDocument } from 'vscode-languageserver-textdocument'
import { createConnection, ProposedFeatures, TextDocuments } from 'vscode-languageserver/node'

import { SnowLspServer } from './server'

const connection = createConnection(ProposedFeatures.all)
const documents = new TextDocuments(TextDocument)
const server = new SnowLspServer(connection, documents)

server.start()
