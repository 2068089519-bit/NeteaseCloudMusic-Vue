<template>
    <div style="margin-bottom: 75px;">
        <!--加载状态-->
        <el-row v-if="loading" type="flex" justify="center" style="margin-top: 50px;">
            <i class="el-icon-loading" style="font-size: 30px;color: #c62f2f;"></i>
        </el-row>
        <!--空状态-->
        <el-row v-else-if="singerList.length === 0" type="flex" justify="center" style="margin-top: 50px;">
            <el-card style="width: 400px;text-align: center;">
                <i class="el-icon-search" style="font-size: 48px;color: #909399;"></i>
                <p style="margin-top: 20px;font-size: 16px;color: #606266;">没有搜到该相关</p>
                <p style="margin-top: 10px;font-size: 14px;color: #909399;">请尝试其他关键词</p>
            </el-card>
        </el-row>
        <el-row v-else v-for="(item,index) in singerList" style="margin-top: 25px;">
            <el-col :span="12" :offset="6" @click.native="toSingerPage(item.id)"
                    :style="index % 2 === 0 ? 'background: rgb(245,245,247)' : ''">
                <el-image :src="item.picUrl" style="width: 100px;height: 100px;"></el-image>
                <span style="position: absolute;top: 40%">{{item.name}}</span>
            </el-col>
        </el-row>
        <!--分页-->
        <el-pagination v-if="singerList.length > 0" style="display: block;width: 20%;margin: 15px auto"
                layout="prev, pager, next" :page-size="queryInfo.limit"
                :total="singerTotal" @current-change="handleCurrentChange">
        </el-pagination>
    </div>
</template>

<script>
    export default {
        data() {
            return {
                searchData: decodeURIComponent(this.$route.params.data),
                //当前的搜索条件
                queryInfo: {
                    keywords: this.$route.params.data,
                    limit: 30,
                    offset: 0,
                    type: 100
                    /* type
                        默认为1
                        1: 单曲 100:歌手 1000:歌单 1014:视频
                    */
                },
                //查询结果总数
                singerTotal: 0,
                //歌曲数的结果集
                singerList: [],
                //加载状态
                loading: true
            }
        },
        created() {
            this.getSingerResult()
        },
        methods: {
            //查询搜索的歌手结果集
            getSingerResult() {
                this.loading = true
                this.$http.get('/search', {params: this.queryInfo}).then(res => {
                    if (res.data.result && res.data.result.artists) {
                        this.singerList = res.data.result.artists
                        this.singerTotal = res.data.result.artistCount
                    } else {
                        this.singerList = []
                        this.singerTotal = 0
                    }
                    this.loading = false
                }).catch(err => {
                    console.error('搜索歌手失败:', err)
                    this.singerList = []
                    this.singerTotal = 0
                    this.loading = false
                })
            },
            //跳转歌手页
            toSingerPage(id) {
                this.$router.push('/singer/' + id)
            },
            //分页插件页数改变
            handleCurrentChange(newPage) {
                this.queryInfo.offset = (newPage - 1) * this.queryInfo.limit
                if (this.queryInfo.offset >= this.songTotal) this.queryInfo.offset = this.songTotal
                this.getSingerResult();
            },
        }
    }
</script>

<style lang="less" scoped>
    .el-col:hover {
        background-color: rgb(235, 236, 237) !important;
        cursor: pointer;
    }
</style>
