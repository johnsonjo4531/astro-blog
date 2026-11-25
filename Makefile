dev:
	npm i && npm run dev

node_modules:
	npm i

dev-host:
	npm run dev -- --host

vibe:
	$(MAKE) vibe_code

vibe_code:
	$(MAKE) opencode_cli_jai

opencode_web_jai:
	jai -j opencode opencode web --hostname 0.0.0.0

opencode_cli_jai:
	jai -j opencode opencode