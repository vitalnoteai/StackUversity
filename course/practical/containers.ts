import { panel, type Module } from "./model.ts";

export const containers: Module[] = [
  {
    chapter: "Package and connect the inventory service",
    lessons: [
      panel({
        key: "docker-build",
        tool: "docker",
        title: "Build a local image",
        goal: "Choose a recipe, a name and a folder to package together.",
        idea: "A Docker image packages a program and the files it needs to run. A Dockerfile gives the build instructions. In `docker build -t stock:v1 .`, `-t` gives the image a name and version tag. The final dot supplies the current folder’s files, so your starting folder matters.",
        why: "An image is a reusable snapshot. The Dockerfile describes the build. In this exercise the file copies app.py from the build folder. A tag is the name you can use again to run this build.",
        fields: [
          [
            "Folder",
            "This practice disk has inventory/Dockerfile, inventory/app.py and a separate reports/Dockerfile. The dot at the end of the command means this folder.",
            ["inventory", "reports", "empty"],
          ],
          [
            "Command",
            "docker build runs the recipe. The -t flag assigns a name and a version separated by a colon. The last argument is the build folder.",
            "lines",
          ],
        ],
        demo: ["inventory", "docker build -t stock:v1 ."],
        compare: [
          0,
          "reports",
          "The same name on a different folder can package the wrong program. Read the source line in the output.",
        ],
        practice:
          "Change v1 to v2. Build the same tag from reports and compare the program inside it.",
        tip: "Use a distinct tag for each build you need to recover.",
        trap: "Changing a tag alone does not change which files are included.",
        predict: [
          ["reports", "docker build -t daily:v3 ."],
          "Which tag identifies the result?",
          "daily:v3",
        ],
        change:
          "Build from the inventory folder. Tag the resulting inventory image stock:v4.",
        start: ["reports", "docker build -t stock:old ."],
        hint: "Start in the folder with the intended Dockerfile. Give the tag after -t and keep the final dot.",
        expected: ["stock:v4 contains inventory/app.py"],
        needs: ["postman-collection", "terminal-cd"],
        context:
          "The inventory and reports folders contain different Dockerfiles. The empty folder has no build recipe.",
        run: ([folder, cmd]) => {
          const tag = /^docker\s+build\s+-t\s+([a-z0-9-]+:[\w.-]+)\s+\.$/.exec(
            cmd.trim(),
          )?.[1];
          if (!tag) return "Expected a build command, tag and folder.";
          if (folder === "empty") return "No Dockerfile in this folder";
          return (
            tag +
            " contains " +
            (folder === "inventory" ? "inventory/app.py" : "reports/report.py")
          );
        },
      }),
      panel({
        key: "docker-port",
        tool: "docker",
        title: "Reach a running container",
        goal: "Map a port on your computer to the port inside the image.",
        idea: "A container is a running instance of an image. An app inside it listens on a numbered port. To reach it from your computer, publish a connection between two ports. In `127.0.0.1:8080:8000`, the browser uses port 8080 on this computer and Docker forwards traffic to port 8000 inside.",
        why: "A container is a running copy of an image. Publishing a port forwards requests from the host computer into it. The stock image listens on port 8000 inside the container. Bind 127.0.0.1 to keep this training endpoint local.",
        fields: [
          [
            "Run locally",
            "docker run starts the image. With -p, read the numbers from left to right as host address, host port and container port. The image tag comes last.",
            "lines",
          ],
          [
            "Browser address",
            "Visit the host port on your computer. The supplied /health endpoint returns 200 ready if it reaches the service.",
          ],
        ],
        demo: [
          "docker run -p 127.0.0.1:8080:8000 stock:v4",
          "http://127.0.0.1:8080/health",
        ],
        compare: [
          1,
          "http://127.0.0.1:8000/health",
          "Using the internal port in the browser misses the published address.",
        ],
        practice:
          "Map local port 9100 to 8000. Run once with the old browser address and again with the new address.",
        tip: "Use a free host port and keep the internal number fixed when the app is unchanged.",
        trap: "The service inside the container does not start listening on a different port just because you changed the host mapping.",
        predict: [
          [
            "docker run -p 127.0.0.1:7050:8000 stock:v4",
            "http://127.0.0.1:7050/health",
          ],
          "Enter the status code returned by the health check.",
          "200",
        ],
        change:
          "Start stock:v4 with host port 9091. Visit its local health endpoint and confirm it answers.",
        start: [
          "docker run -p 127.0.0.1:8000:9091 stock:v4",
          "http://127.0.0.1:8000/health",
        ],
        hint: "The host number must appear twice, once before :8000 and again after 127.0.0.1 in your URL.",
        expected: ["9091 → 8000 · 200 ready"],
        needs: ["docker-build", "rest-read"],
        context:
          "The stock:v4 image is available locally. Its server listens on port 8000 inside the container and provides a /health route.",
        run: ([cmd, url]) => {
          const match =
            /^docker\s+run\s+-p\s+127\.0\.0\.1:(\d+):(\d+)\s+stock:v4$/.exec(
              cmd.trim(),
            );
          if (!match || Number(match[1]) < 1024 || Number(match[1]) > 65535)
            return "Use stock:v4 and a local practice port between 1024 and 65535.";
          const [, port, inner] = match;
          if (
            inner !== "8000" ||
            !url.startsWith("http://127.0.0.1:" + port + "/")
          )
            return "Connection refused";
          return (
            port +
            " → " +
            inner +
            " · " +
            (url.endsWith(":" + port + "/health") ? "200 ready" : "404 missing")
          );
        },
      }),
      panel({
        key: "compose-host",
        tool: "compose",
        title: "Connect two containers",
        goal: "Use a service name to find a database on the Compose network.",
        idea: "Docker Compose starts related services together. Each service has its own idea of `localhost`, which means “this container.” To reach the database from the API container, use the database service’s name and the port it listens on inside the network. The host computer may use a different port.",
        why: "Compose reads a file describing cooperating services. The supplied file starts an api and a database on one network. Inside api, localhost means api itself. The database is reachable by its service name on its internal port.",
        fields: [
          [
            "Database service",
            "The key under services names the database. The practice recipe can call it db or warehouse.",
            ["db", "warehouse"],
          ],
          [
            "DB_HOST",
            "This environment variable tells the API which host to contact. It should match the database service name.",
          ],
          [
            "DB_PORT",
            "The internal database port is 5432. Port 15432 is only published to the host computer.",
            ["5432", "15432"],
          ],
          [
            "Start",
            "Run docker compose up to start the pair. The -d flag leaves them in the background.",
            "lines",
          ],
        ],
        demo: ["db", "db", "5432", "docker compose up -d"],
        compare: [
          1,
          "localhost",
          "The API now tries to find a database inside its own container.",
        ],
        practice:
          "Rename db to warehouse. Run once, then update DB_HOST and try again.",
        tip: "A database can be reachable to the API without a public port.",
        trap: "A working connection from your laptop proves little about the network inside a container.",
        predict: [
          ["warehouse", "warehouse", "15432", "docker compose up -d"],
          "What status appears for the database connection, connected or refused?",
          "refused",
        ],
        change:
          "Start the two services in the background using the warehouse database. Make the API connect internally and pass the write and read check.",
        start: ["db", "localhost", "15432", "docker compose up"],
        hint: "Match the database host with the renamed service and select the container port.",
        expected: [
          "warehouse connected · pen = 2",
          "warehouse connected · bag = 7",
        ],
        needs: ["docker-port"],
        context:
          "The API and database share a Compose network. The database’s internal port is 5432. The host computer can reach it on 15432.",
        run: ([db, host, port, cmd], k) => {
          if (cmd.trim() !== "docker compose up -d")
            return "Start the services in the background.";
          if (host === "localhost" || host !== db) return "Host unreachable";
          if (port !== "5432") return "Database refused";
          const items = new Map<string, number>();
          items.set(k ? "bag" : "pen", k ? 7 : 2);
          return (
            db +
            " connected · " +
            (k ? "bag" : "pen") +
            " = " +
            items.get(k ? "bag" : "pen")
          );
        },
      }),
      panel({
        key: "compose-volume",
        tool: "compose",
        title: "Keep data between starts",
        goal: "Mount storage at the location used by the database.",
        idea: "A container can be replaced during an update. A volume stores data independently of that container. Mount the volume at the folder where the database actually writes its files. When the replacement starts, attach the same named volume at the same location and check for the earlier records.",
        why: "The training database stores its files under /data. Replacing a container removes its own writable layer. A named volume keeps its contents independently. The lab writes a count, replaces a database container and reads the count back.",
        fields: [
          [
            "Volume name",
            "The Compose file declares two named volumes. Pick which one should hold the database.",
            ["stockdata", "scratch", "none"],
          ],
          [
            "Mount path",
            "The name is followed by a colon and the container directory in the volumes entry. Only /data holds the files in this image.",
            ["/data", "/tmp"],
          ],
          [
            "After replacement",
            "Mount the same volume to reopen the original files.",
            ["stockdata", "scratch", "none"],
          ],
        ],
        demo: ["scratch", "/data", "scratch"],
        compare: [
          2,
          "stockdata",
          "The original data still exists in scratch. The new container opens a different volume.",
        ],
        practice:
          "Put stockdata on both sides. Test /tmp, then /data. Notice when quantities survive replacement.",
        tip: "A persistent volume still needs a separate tested backup.",
        trap: "Mounting the right volume at a different path leaves the database writing outside the volume.",
        predict: [
          ["stockdata", "/tmp", "stockdata"],
          "After replacement is the stock present or missing?",
          "missing",
        ],
        change:
          "Use stockdata as the long-lived volume. Keep stock after replacing the database container.",
        start: ["none", "/tmp", "scratch"],
        hint: "Mount stockdata at the actual database path both times.",
        expected: ["stockdata · present · 3", "stockdata · present · 8"],
        needs: ["compose-host"],
        context:
          "The database stores stock in /data. The lab writes a count, replaces the container, then reads the count using the selected volume.",
        run: ([first, path, last], k) => {
          const data = new Map<string, number>();
          if (first !== "none" && path === "/data") data.set(first, k ? 8 : 3);
          return (
            last +
            " · " +
            (data.has(last) ? "present · " + data.get(last) : "missing")
          );
        },
      }),
    ],
  },
];
