.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara629 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara629 demo

grafico:
	./bin/ara629 grafico > assets/grafico.svg

serve:
	./bin/ara629 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara629 grafico > /tmp/ara629-grafico-check.svg
	diff assets/grafico.svg /tmp/ara629-grafico-check.svg
	./bin/ara629 catalogo --json > /tmp/ara629-catalogo-check.json
	diff exemplo/catalogo.json /tmp/ara629-catalogo-check.json
	./bin/ara629 demo > /dev/null

clean:
	rm -rf node_modules dist
