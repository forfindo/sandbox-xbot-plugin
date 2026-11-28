import {type ExecResult, definePlugin} from "@xopenbot/plugin";
import {init, exec, saveCtx} from "@xopenbot/sandbox"
import type {MessageEvent} from "@xopenbot/onebot";

export interface SandboxConfig {
  master: string[];
  botAPI: string[];
}

const plugin = definePlugin<SandboxConfig>()({
  info: {
    name: "sandbox",
    version: "1.0.0",
    description: "js沙箱",
    manifest: {
      depsOn: {
        sendGroupMessage: 'function',
        sendPrivateMessage: 'function',
        getSelfInfo: 'function',
        deleteMessage: 'function',
        getMessage: 'function',
        getGroupList: 'function',
        getGroupMemberList: 'function',
        leaveGroup: 'function'
      }
    }
  },
  async init({bot, config}) {
    await init([bot], config);
    return {};
  },
  loadCommand() {
    return [
      {
        name: "exec",
        pattern: ['*'],
        priority: 9,
        execute: function (input: string, ctx) {
          const event = ctx.raw_event as MessageEvent;
          exec({
            ...event
          }).then(result => {
            if (result && !(Array.isArray(result) && result.length === 0)) {
              if (event.group_id) {
                ctx.bot.sendGroupMessage(String(event.group_id), result);
              } else if (event.user_id) {
                ctx.bot.sendPrivateMessage(event.user_id, result);
              }
            }
          })
          return {
            next: true
          };
        }
      },
      {
        name: "save",
        pattern: ["sandbox save"],
        priority: 9,
        execute: function () {
          saveCtx();
          return {
            content: [
              {
                type: 'text',
                text: new Date().toLocaleString()
              }
            ]
          }
        }
      }
    ];
  }
})

export default plugin;