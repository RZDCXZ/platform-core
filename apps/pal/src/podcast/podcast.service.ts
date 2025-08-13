import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { DateTimeRange } from "@repo/shared-module/common/entities/datetime-range.entity";
import { CreatePodcastDto } from "./dto/create-podcast.dto";
import { ListPodcastQuery } from "./dto/list-podcast.dto";
import { UpdatePodcastDto } from "./dto/update-podcast.dto";
import { Podcast, PodcastDocument } from "./entities/podcast.entity";

function buildopenTimeFilter(openTime: DateTimeRange) {
  const { start: queryStart, end: queryEnd } = openTime;
  return {
    $and: [
      { $ne: ["$settings.openTime.start", null] },
      { $ne: ["$settings.openTime.end", null] },
      {
        $function: {
          body: `function (docStart, docEnd, queryStart, queryEnd) {
            function toMinutes(t) {
              if (!t || typeof t !== "string") return null;
              const [h, m] = t.split(":").map(Number);
              return h * 60 + m;
            }
            const s1 = toMinutes(docStart);
            const e1 = toMinutes(docEnd);
            const s2 = toMinutes(queryStart);
            const e2 = toMinutes(queryEnd);
            if (s1 === null || e1 === null || s2 === null || e2 === null)
              return false;

            const normalize = (start, end) =>
              end >= start
                ? [[start, end]]
                : [
                    [start, 1440],
                    [0, end],
                  ];

            const r1Ranges = normalize(s1, e1);
            const r2Ranges = normalize(s2, e2);
            return r1Ranges.some(([s1, e1]) =>
              r2Ranges.some(([s2, e2]) => s1 <= e2 && e1 >= s2),
            );
          }`,
          args: [
            "$settings.openTime.start",
            "$settings.openTime.end",
            queryStart,
            queryEnd,
          ],
          lang: "js",
        },
      },
    ],
  };
}
@Injectable()
export class PodcastService {
  constructor(
    @InjectModel(Podcast.name)
    private readonly PodcastModel: Model<PodcastDocument>,
  ) {}

  async create(createDto: CreatePodcastDto) {
    const createdPodcast = new this.PodcastModel(createDto);
    return await createdPodcast.save();
  }

  count(query: ListPodcastQuery): Promise<number> {
    const { openTime, ...rest } = query;
    const { filter } = buildMongooseQuery(rest);
    if (openTime) {
      filter.$expr = buildopenTimeFilter(openTime);
    }
    return this.PodcastModel.countDocuments(filter).exec();
  }

  list(query: ListPodcastQuery): Promise<PodcastDocument[]> {
    const { openTime, ...rest } = query;
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(rest);
    if (openTime) {
      filter.$expr = buildopenTimeFilter(openTime);
    }
    return this.PodcastModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<PodcastDocument> {
    return this.PodcastModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdatePodcastDto,
  ): Promise<PodcastDocument> {
    return await this.PodcastModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    }).exec();
  }

  async delete(id: string) {
    return await this.PodcastModel.findByIdAndDelete(id).exec();
  }
}
